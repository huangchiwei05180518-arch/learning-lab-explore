// The single roster for this address. The existing patient and imaging
// stations are part of the open teaching hall. The normal west wing opens onto a
// hospital street. Assigning compact west bays below selects the earlier
// one- or two-room layout instead (these occupy the same portals).
export const hospitalAreas=Object.freeze([
  {id:'teaching',kind:'hall',services:true,width:10.028,front:.826,depth:7.214,
    entrance:2.8,recess:.612,vestibule:1.404,canopy:2.462,cap:5.57,screen:1.948,
    fixtures:['admission','anatomy','patient','film','basin','waiting','chair']},
  // {id:'recovery',kind:'ward',bay:'front'},
  // {id:'surgery',kind:'theatre',bay:'rear'},
].map(area=>Object.freeze(area)));
