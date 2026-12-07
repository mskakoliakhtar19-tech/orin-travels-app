const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");

if (!admin.apps.length) {
  admin.initializeApp();
}
const db = admin.firestore();

// Firebase Secret: firebase functions:secrets:set ADMIN_INIT_PASSWORD (মান: nadim&najmul)
const ADMIN_INIT_PASSWORD = defineSecret("ADMIN_INIT_PASSWORD");

async function writeAuditLog(actorUid, actorRole, action, targetCollection, targetId, metadata = {}) {
  await db.collection("auditLogs").add({
    actorUid,
    actorRole,
    action,
    targetCollection,
    targetId,
    metadata,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

async function assertAdmin(uid) {
  const snap = await db.collection("users").doc(uid).get();
  if (!snap.exists || snap.data().role !== "admin" || snap.data().isActive !== true) {
    throw new HttpsError("permission-denied", "Only active admin can perform this action.");
  }
  return snap.data();
}

// 1. Admin Login by Username ("Najmul") & Password ("nadim&najmul")
exports.adminLoginWithCredentials = onCall(
  { secrets: [ADMIN_INIT_PASSWORD] },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError("unauthenticated", "Sign in required first.");
    }

    const { username, password } = request.data || {};
    const cleanUser = String(username || "").trim();
    const cleanPass = String(password || "");

    const adminAuthRef = db.collection("appConfig").doc("adminAuth");
    const adminAuthSnap = await adminAuthRef.get();

    let expectedUsername = "Najmul";
    let expectedPassword = ADMIN_INIT_PASSWORD.value();

    if (adminAuthSnap.exists && adminAuthSnap.data().username) {
      expectedUsername = adminAuthSnap.data().username;
    }
    if (adminAuthSnap.exists && adminAuthSnap.data().accessCode) {
      expectedPassword = adminAuthSnap.data().accessCode;
    }

    if (cleanUser !== expectedUsername || cleanPass !== expectedPassword) {
      await writeAuditLog(request.auth.uid, "unknown", "FAILED_ADMIN_LOGIN", "users", request.auth.uid, {
        attemptedUsername: cleanUser,
      });
      throw new HttpsError("permission-denied", "Invalid admin username or password.");
    }

    await db.collection("users").doc(request.auth.uid).set(
      {
        username: expectedUsername,
        role: "admin",
        isActive: true,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    await writeAuditLog(request.auth.uid, "admin", "ADMIN_LOGIN_SUCCESS", "users", request.auth.uid, {
      username: expectedUsername,
    });

    return {
      success: true,
      role: "admin",
      username: expectedUsername,
    };
  }
);

// 2. Handover App Admin Ownership to Another Person
exports.transferAdminOwnership = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }

  const currentAdmin = await assertAdmin(request.auth.uid);
  const {
    newAdminUid,
    newAdminUsername,
    newAdminPassword,
    demoteCurrentAdmin = true,
  } = request.data || {};

  if (!newAdminUid || !newAdminUsername || !newAdminPassword) {
    throw new HttpsError(
      "invalid-argument",
      "newAdminUid, newAdminUsername, and newAdminPassword are required."
    );
  }

  const targetUserSnap = await db.collection("users").doc(newAdminUid).get();
  if (!targetUserSnap.exists) {
    throw new HttpsError("not-found", "Target user profile not found.");
  }

  await db.runTransaction(async (tx) => {
    tx.set(
      db.collection("appConfig").doc("adminAuth"),
      {
        username: String(newAdminUsername).trim(),
        accessCode: String(newAdminPassword),
        ownerUid: newAdminUid,
        transferredFromUid: request.auth.uid,
        transferredAt: admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    tx.update(db.collection("users").doc(newAdminUid), {
      username: String(newAdminUsername).trim(),
      role: "admin",
      isActive: true,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (demoteCurrentAdmin && newAdminUid !== request.auth.uid) {
      tx.update(db.collection("users").doc(request.auth.uid), {
        role: "passenger",
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }
  });

  await writeAuditLog(
    request.auth.uid,
    currentAdmin.role,
    "TRANSFER_ADMIN_OWNERSHIP",
    "appConfig",
    "adminAuth",
    {
      newAdminUid,
      newAdminUsername: String(newAdminUsername).trim(),
      demotedPreviousAdmin: Boolean(demoteCurrentAdmin),
    }
  );

  return {
    success: true,
    newAdminUid,
    newAdminUsername: String(newAdminUsername).trim(),
  };
});

// 3. Update Payment Methods Collected from Counter / Gateway
exports.updatePaymentSettings = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }
  const adminUser = await assertAdmin(request.auth.uid);

  const { paymentConfig } = request.data || {};
  if (!paymentConfig || typeof paymentConfig !== "object") {
    throw new HttpsError("invalid-argument", "paymentConfig object is required.");
  }

  await db.collection("appConfig").doc("paymentSettings").set(
    {
      ...paymentConfig,
      updatedBy: request.auth.uid,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await writeAuditLog(
    request.auth.uid,
    adminUser.role,
    "UPDATE_PAYMENT_SETTINGS",
    "appConfig",
    "paymentSettings",
    { updatedBy: request.auth.uid }
  );

  return { success: true };
});

// 4. Book Bus Seats Safely
exports.bookOrinEnterpriseSeats = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required to book tickets.");
  }

  const {
    tripId,
    seats,
    passengerName,
    passengerPhone,
    boardingPoint,
    droppingPoint,
  } = request.data || {};

  if (
    !tripId ||
    !Array.isArray(seats) ||
    seats.length === 0 ||
    !passengerName ||
    !passengerPhone ||
    !boardingPoint ||
    !droppingPoint
  ) {
    throw new HttpsError("invalid-argument", "All booking fields and seats are required.");
  }

  const cleanSeats = [...new Set(seats.map((s) => String(s).trim()).filter(Boolean))];
  if (cleanSeats.length === 0) {
    throw new HttpsError("invalid-argument", "At least one seat number is required.");
  }

  const tripRef = db.collection("trips").doc(tripId);
  const ticketRef = db.collection("tickets").doc();

  return await db.runTransaction(async (tx) => {
    const tripSnap = await tx.get(tripRef);
    if (!tripSnap.exists) {
      throw new HttpsError("not-found", "Trip not found.");
    }

    const trip = tripSnap.data();
    if (trip.status === "cancelled" || trip.status === "completed") {
      throw new HttpsError("failed-precondition", "Trip is not open for booking.");
    }

    const totalSeats = Number(trip.totalSeats);
    if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
      throw new HttpsError("failed-precondition", "Total seat count is not yet verified.");
    }

    const farePerSeat = Number(trip.farePerSeat);
    if (!Number.isFinite(farePerSeat) || farePerSeat <= 0) {
      throw new HttpsError("failed-precondition", "Seat fare is not configured.");
    }

    const bookedSeats = Array.isArray(trip.bookedSeats) ? trip.bookedSeats : [];
    for (const seat of cleanSeats) {
      if (bookedSeats.includes(seat)) {
        throw new HttpsError("already-exists", `Seat ${seat} is already booked.`);
      }
    }

    const totalAmount = farePerSeat * cleanSeats.length;

    tx.update(tripRef, {
      bookedSeats: admin.firestore.FieldValue.arrayUnion(...cleanSeats),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    tx.set(ticketRef, {
      companyName: "অরিন এন্টারপ্রাইজ",
      userId: request.auth.uid,
      tripId,
      routeTitle: trip.routeTitle || "",
      busModel: trip.busModel || "",
      busCategory: trip.busCategory || "",
      journeyDate: trip.journeyDate || "",
      departureTime: trip.departureTime || "",
      passengerName: String(passengerName).trim(),
      passengerPhone: String(passengerPhone).trim(),
      boardingPoint: String(boardingPoint).trim(),
      droppingPoint: String(droppingPoint).trim(),
      seats: cleanSeats,
      farePerSeat,
      amount: totalAmount,
      paymentStatus: "unpaid",
      ticketStatus: "reserved",
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {
      ticketId: ticketRef.id,
      seats: cleanSeats,
      farePerSeat,
      amount: totalAmount,
    };
  });
});
