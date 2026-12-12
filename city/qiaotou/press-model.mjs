const ready=Object.freeze({juice:'尚未分出',fiber:'尚未分出',status:'尚未壓榨。'});
const pressed=Object.freeze({juice:'流入下方汁槽',fiber:'由右側排出',status:'完成壓榨：蔗汁與蔗渣分離，還沒有變成砂糖。'});
export function pressReading(step){
 if(step!==0&&step!==1) throw new RangeError('Invalid press stage');
 return step===0?ready:pressed;
}
