// Public pedestrian paths from OpenStreetMap contributors (ODbL).
// Taichung: station square / public concourse, OSM ways 1306576008, 1004874773 and 1306576009.
// Changhua: pedestrian bridge and Fan Trail, ways 211886398, 889406236, 307109021 and 307329593.
// Short junction connectors are drawn from public entrances and the municipal Fan Trail guide.
// Points use the same EPSG:3826 offsets as the Taiwan atlas. X is east and Z is south.
export const walkAreas={
  taichung:{
    points:{
      "city":[67695.9, 128896.4],
      "plaza-west":[67706.1, 128903.0],
      "plaza":[67732.5, 128890.9],
      "12100583344":[67748.3, 128885.9],
      "12100583345":[67781.7, 128877.3],
      "14405418808":[67795.1, 128881.9],
      "concourse":[67799.2, 128883.3],
      "9271410709":[67813.1, 128883.1],
      "12100583346":[67835.8, 128880.8],
      "12100583347":[67855.5, 128876.4],
      "platform":[67871.6, 128871.2],
      "south-square":[67746.7, 128913.1],
      "plaza-north":[67792.5, 128862.2],
    },
    paths:[
      ["city", "plaza-west", "plaza", "12100583344", "12100583345", "14405418808", "concourse", "9271410709", "12100583346", "12100583347", "platform"],
      ["plaza", "south-square"],
      ["concourse", "plaza-north"],
    ]
  },
  changhua:{
    points:{
      "platform":[52783.2, 134976.3],
      "station-exit":[52802.8, 134981.6],
      "2218235940":[52683.3, 134909.5],
      "3874630011":[52681.4, 134912.6],
      "skybridge":[52677.8, 134910.2],
      "rear-station":[52683.8, 134910.6],
      "8268736777":[52692.4, 134911.5],
      "8268736778":[52728.9, 134866.4],
      "8268736779":[52744.3, 134844.1],
      "green-corridor":[52792.8, 134766.5],
      "8268736781":[52813.2, 134735.1],
      "3124338634":[52833.0, 134706.9],
      "hub":[52853.3, 134686.4],
      "park":[52869.7, 134636.6],
      "turn":[52890.2, 134603.4],
      "3121763964":[52900.7, 134589.7],
      "3121763963":[52902.7, 134584.0],
      "roundhouse-fork":[52903.9, 134571.2],
      "3121763992":[52933.4, 134572.4],
      "3121763991":[52933.9, 134568.5],
      "roundhouse":[52954.8, 134548.1],
      "station-square":[52815.7, 134996.3],
      "front-street":[52831.1, 135010.4],
      "3121763961":[52907.1, 134559.4],
      "3121763960":[52903.7, 134555.8],
      "north-path":[52913.1, 134536.6],
    },
    paths:[
      ["platform", "station-exit", "2218235940", "3874630011", "skybridge", "rear-station", "8268736777", "8268736778", "8268736779", "green-corridor", "8268736781", "3124338634", "hub", "park", "turn", "3121763964", "3121763963", "roundhouse-fork", "3121763992", "3121763991", "roundhouse"],
      ["station-exit", "station-square", "front-street"],
      ["roundhouse-fork", "3121763961", "3121763960", "north-path"],
    ]
  },
};
