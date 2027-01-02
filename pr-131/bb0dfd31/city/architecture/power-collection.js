// Existing working lesson devices. Each mount is used by placement,
// the fitted room, collision, signs and the activity. Heading is in radians.
const half=Math.PI/2;
export const gridEquipment={
  generation:[8.166,46.694,-half],
  transmission:[8.166,49.118,-half],
  substation:[5.25,49.917,Math.PI],
  distribution:[2.33,49.118,half],
  fixture:[2.33,46.694,half]
};
export const facultyDesk=[6.937,50.017,Math.PI];

// Append physical models here. Dimensions are wall length, depth and height.
// The public gallery is separate from the lesson sequence.
export const gridWorks=[
  {"id":"green","name":"草坡剖面","note":"一面屋頂隔開設備和草坡，兩側的用途不同。","size":[2.29,1.089,1.31],"model":"slope"},
  {"id":"court","name":"屋頂步道","note":"步道沿坡轉彎，行人可以分段停下來。","size":[2.11,1.126,1.25],"model":"switchback"},
  {"id":"water","name":"雨水花園","note":"看藍色水路怎麼從斜屋頂接到低處的花圃。","size":[2.51,1.133,1.33],"model":"water"}
];
