import {districts as taichungDistricts,extent as taichungExtent} from './taichung-districts.js';
import {taichungPlaces} from './taichung-landmarks.js?v=landmark-catalog-2';
import {makeTaichungLandmark} from './taichung-models.js?v=landmark-catalog-2';
import {districts as changhuaDistricts,extent as changhuaExtent} from './changhua-districts.js';
import {changhuaPlaces} from './changhua-landmarks.js?v=landmark-catalog-2';
import {makeChanghuaLandmark} from './changhua-models.js?v=landmark-catalog-2';
import {changhuaVisits} from './changhua-visits.js?v=landmark-catalog-2';

export const countyAtlases={
  B:{
    code:'B',name:'臺中',allName:'臺中全市',districtLabel:'行政區',
    districts:taichungDistricts,extent:taichungExtent,places:taichungPlaces,makeLandmark:makeTaichungLandmark,
    boundaryName:'臺中市區界圖',boundaryUrl:'https://data.gov.tw/dataset/84038',
    overviewLink:['進入知識島嶼','../knowledge-city.html'],
    walkAt:'old-taichung-station',walkLink:['從原街景開始走','../knowledge-city.html?world=central&point=old-taichung-station']
  },
  N:{
    code:'N',name:'彰化',allName:'彰化全縣',districtLabel:'鄉鎮市',
    districts:changhuaDistricts,extent:changhuaExtent,places:changhuaPlaces,makeLandmark:makeChanghuaLandmark,visits:changhuaVisits,
    boundaryName:'國土測繪中心鄉鎮市區界線',boundaryUrl:'https://data.gov.tw/dataset/7441',
    overviewLink:['看臺中—彰化臺鐵地圖','./rail-geography.html?county=N'],
    walkAt:'changhua-roundhouse',walkLink:['從彰化車站走到車庫','../knowledge-city.html?world=central&point=3360']
  }
};
