const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();
const ADMIN_INIT_PASSWORD = defineSecret('ADMIN_INIT_PASSWORD');
const now = () => admin.firestore.FieldValue.serverTimestamp();
async function assertAdmin(uid) {
  const snap = await db.collection('users').doc(uid).get();
  if (!snap.exists || snap.data().role !== 'admin' || snap.data().isActive !== true) throw new HttpsError('permission-denied', 'Active administrator access is required.');
  return snap.data();
}
async function audit(uid, action, target, details={}) {
  await db.collection('auditLogs').add({actorUid:uid,action,target,details,createdAt:now()});
}
exports.adminLoginWithCredentials = onCall({secrets:[ADMIN_INIT_PASSWORD]}, async request => {
  if (!request.auth) throw new HttpsError('unauthenticated','Sign in before administrator login.');
  const {username,password}=request.data||{};
  const config=await db.collection('appConfig').doc('adminAuth').get();
  const expectedUsername=config.exists&&config.data().username?config.data().username:'ORIN_ADMIN';
  const expectedPassword=config.exists&&config.data().accessCode?config.data().accessCode:ADMIN_INIT_PASSWORD.value();
  if (!expectedPassword || String(username||'')!==expectedUsername || String(password||'')!==expectedPassword) throw new HttpsError('permission-denied','Invalid administrator credentials.');
  const ref=db.collection('users').doc(request.auth.uid);
  await ref.set({role:'admin',isActive:true,updatedAt:now()},{merge:true});
  await audit(request.auth.uid,'ADMIN_LOGIN','users/'+request.auth.uid);
  return {success:true,role:'admin'};
});
const ALLOWED_COLLECTIONS=new Set(['routes','counters','buses','schedules','fares','seatLayouts','notifications','refunds']);
exports.adminCatalogAction=onCall(async request=>{
  if(!request.auth) throw new HttpsError('unauthenticated','Sign-in required.');
  await assertAdmin(request.auth.uid);
  const {action}=request.data||{};
  if(action==='saveRoute'||action==='saveCounter'){
    const kind=action==='saveRoute'?'route':'counter';const data=request.data[kind];
    if(!data||typeof data!=='object') throw new HttpsError('invalid-argument','Record data is required.');
    if(kind==='route'&&(!String(data.from||'').trim()||!String(data.to||'').trim()||!Number.isFinite(Number(data.fare)))) throw new HttpsError('invalid-argument','Origin, destination and proposed fare are required.');
    if(kind==='counter'&&!String(data.name||'').trim()) throw new HttpsError('invalid-argument','Counter name is required.');
    const collection=kind==='route'?'routes':'counters';const ref=db.collection(collection).doc();
    const record={...data,status:kind==='route'?'pending':undefined,createdBy:request.auth.uid,createdAt:now(),updatedAt:now()};
    if(kind==='route'){record.status='pending';record.fareStatus='pending';record.distance=null;record.duration=null;}
    else{record.phoneStatus='pending';record.addressStatus='pending';}
    await ref.set(record);await audit(request.auth.uid,'CREATE_'+kind.toUpperCase(),collection+'/'+ref.id);return {id:ref.id};
  }
  if(action==='approveRoute'){
    const id=String(request.data.routeId||'');if(!id)throw new HttpsError('invalid-argument','routeId required.');
    const ref=db.collection('routes').doc(id);const snap=await ref.get();if(!snap.exists)throw new HttpsError('not-found','Route not found.');
    const data=snap.data();if(!Number.isFinite(Number(data.fare))||Number(data.fare)<=0)throw new HttpsError('failed-precondition','A valid fare must be configured and verified before route activation.');
    await ref.update({status:'active',fareStatus:'verified',fareVerifiedBy:request.auth.uid,fareVerifiedAt:now(),updatedAt:now()});await audit(request.auth.uid,'APPROVE_ROUTE',id);return {success:true};
  }
  if(action==='verifyCounterPhone'){
    const id=String(request.data.counterId||'');if(!id)throw new HttpsError('invalid-argument','counterId required.');
    const ref=db.collection('counters').doc(id);const snap=await ref.get();if(!snap.exists)throw new HttpsError('not-found','Counter not found.');
    if(!/^\+?[0-9][0-9\s-]{7,16}$/.test(String(snap.data().phone||'')))throw new HttpsError('failed-precondition','A valid counter phone number is required.');
    await ref.update({phoneStatus:'verified',phoneVerifiedBy:request.auth.uid,phoneVerifiedAt:now(),updatedAt:now()});await audit(request.auth.uid,'VERIFY_COUNTER_PHONE',id);return {success:true};
  }
  throw new HttpsError('invalid-argument','Unsupported administrator action.');
});
exports.reserveSeats=onCall(async request=>{
  if(!request.auth)throw new HttpsError('unauthenticated','Sign-in required to reserve seats.');
  const {scheduleId,seats,passengerName,passengerPhone,boardingPoint,droppingPoint}=request.data||{};
  const clean=[...new Set((Array.isArray(seats)?seats:[]).map(x=>String(x).trim()).filter(Boolean))];
  if(!scheduleId||!clean.length||clean.length>6||!passengerName||!passengerPhone||!boardingPoint||!droppingPoint)throw new HttpsError('invalid-argument','Provide schedule, 1–6 unique seats and passenger details.');
  const scheduleRef=db.collection('schedules').doc(String(scheduleId));const bookingRef=db.collection('bookings').doc();const expiry=Date.now()+10*60*1000;
  await db.runTransaction(async tx=>{
    const scheduleSnap=await tx.get(scheduleRef);if(!scheduleSnap.exists)throw new HttpsError('not-found','Schedule not found.');
    const schedule=scheduleSnap.data();if(schedule.status!=='active')throw new HttpsError('failed-precondition','This schedule is not open for booking.');
    const routeSnap=await tx.get(db.collection('routes').doc(String(schedule.routeId||'')));
    if(!routeSnap.exists||routeSnap.data().status!=='active'||routeSnap.data().fareStatus!=='verified')throw new HttpsError('failed-precondition','Route and fare are not administrator-approved.');
    const fare=Number(schedule.fare??routeSnap.data().fare);if(!Number.isFinite(fare)||fare<=0)throw new HttpsError('failed-precondition','Verified fare is unavailable.');
    const seatRefs=clean.map(seat=>scheduleRef.collection('seatReservations').doc(seat));
    const seatSnaps=[];for(const ref of seatRefs)seatSnaps.push(await tx.get(ref));
    for(let i=0;i<seatSnaps.length;i++){const snap=seatSnaps[i];if(snap.exists&&snap.data().status==='booked')throw new HttpsError('already-exists',`Seat ${clean[i]} is already booked.`);if(snap.exists&&snap.data().status==='held'&&Number(snap.data().expiresAt)>Date.now())throw new HttpsError('already-exists',`Seat ${clean[i]} is temporarily reserved.`);}
    for(let i=0;i<seatRefs.length;i++)tx.set(seatRefs[i],{status:'held',bookingId:bookingRef.id,userId:request.auth.uid,expiresAt:expiry,updatedAt:now()});
    tx.set(bookingRef,{bookingId:bookingRef.id,userId:request.auth.uid,scheduleId:String(scheduleId),routeId:String(schedule.routeId),routeName:`${routeSnap.data().from||'Dhaka'} – ${routeSnap.data().to||''}`,busId:schedule.busId||null,busName:schedule.busName||null,journeyDate:schedule.journeyDate||null,seats:clean,passengerName:String(passengerName).trim(),passengerPhone:String(passengerPhone).trim(),boardingPoint:String(boardingPoint).trim(),droppingPoint:String(droppingPoint).trim(),farePerSeat:fare,totalAmount:fare*clean.length,paymentStatus:'pending',bookingStatus:'reserved',holdExpiresAt:admin.firestore.Timestamp.fromMillis(expiry),createdAt:now()});
  });
  return {bookingId:bookingRef.id,expiresAt:expiry,paymentStatus:'pending'};
});
exports.recordVerifiedPayment=onCall(async request=>{
  if(!request.auth)throw new HttpsError('unauthenticated','Authentication required.');
  await assertAdmin(request.auth.uid);
  const {bookingId,provider,providerReference,amount}=request.data||{};
  if(!bookingId||!provider||!providerReference||!Number.isFinite(Number(amount)))throw new HttpsError('invalid-argument','Verified provider transaction information is required.');
  const ref=db.collection('bookings').doc(String(bookingId));
  await db.runTransaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists)throw new HttpsError('not-found','Booking not found.');const b=snap.data();
    if(b.paymentStatus==='paid')throw new HttpsError('already-exists','Booking is already paid.');
    if(Number(amount)!==Number(b.totalAmount))throw new HttpsError('failed-precondition','Payment amount does not match booking total.');
    const sref=db.collection('schedules').doc(b.scheduleId);const refs=b.seats.map(s=>sref.collection('seatReservations').doc(s));const snaps=[];for(const r of refs)snaps.push(await tx.get(r));
    if(snaps.some(x=>!x.exists||x.data().bookingId!==bookingId||x.data().status!=='held'))throw new HttpsError('failed-precondition','Seat hold expired or no longer belongs to this booking.');
    tx.update(ref,{paymentStatus:'paid',bookingStatus:'confirmed',paymentProvider:String(provider),providerReference:String(providerReference),paidAt:now(),updatedAt:now()});for(const r of refs)tx.update(r,{status:'booked',updatedAt:now()});
  });
  await audit(request.auth.uid,'RECORD_VERIFIED_PAYMENT',bookingId,{provider:String(provider)});return {success:true};
});
exports.transferAdminOwnership=onCall(async request=>{
  if(!request.auth)throw new HttpsError('unauthenticated','Authentication required.');await assertAdmin(request.auth.uid);
  const {newAdminUid,newAdminUsername,demoteCurrentAdmin=true}=request.data||{};if(!newAdminUid||!newAdminUsername)throw new HttpsError('invalid-argument','New administrator uid and username are required.');
  const target=db.collection('users').doc(String(newAdminUid));const snap=await target.get();if(!snap.exists)throw new HttpsError('not-found','Target user profile not found.');
  await db.runTransaction(async tx=>{tx.update(target,{username:String(newAdminUsername).trim(),role:'admin',isActive:true,updatedAt:now()});if(demoteCurrentAdmin&&newAdminUid!==request.auth.uid)tx.update(db.collection('users').doc(request.auth.uid),{role:'passenger',updatedAt:now()});});
  await audit(request.auth.uid,'TRANSFER_ADMIN_OWNERSHIP',String(newAdminUid));return {success:true};
});
