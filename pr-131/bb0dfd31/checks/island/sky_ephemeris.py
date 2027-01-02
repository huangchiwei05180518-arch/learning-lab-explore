"""Independent geometric ephemeris, no observed data sent to any service."""
import json, math, subprocess
import ephem
program=r"""
 import {readFileSync} from 'node:fs'
 import {calculateSky,locations,parseUTC,decodeStars} from './city/taiwan-sky.js'
 const read=(tier)=>{
   const data=readFileSync('assets/space/hyg-v41-'+tier+'.bin')
   return decodeStars(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),tier==='faint')
 }
 const stars=read('faint').concat(read('bright'))
 for(const location of [...locations,{id:'transit',latitude:12.3,longitude:176.8},{id:'west',latitude:-47.0,longitude:-161.124}]){
   for (const date of ['2001-01-01T00:00','2024-03-21T00:00','2026-06-21T12:00','2026-09-23T17:13','2026-12-15T21:00','2026-12-24T01:28','2031-02-08T21:45']){
     const sky=calculateSky(parseUTC(date),stars,location)
     const bodies=[sky.moon,sky.sun,...sky.planets,...stars.filter(t=>['Polaris','Sirius','Betelgeuse','Vega','Canopus'].includes(t.id))]
     console.log(JSON.stringify({location,date,bodies:bodies.map(t=>[t.id,t.altitude,t.azimuth]),illumination:sky.sunlit}))
   }
 }
"""
rows=subprocess.run(['node','--input-type=module'], input=program,text=True,check=True,capture_output=True).stdout.splitlines()
out={};maxphase=0;worst={}
for line in rows:
    r=json.loads(line);loc=r['location']
    o=ephem.Observer()
    o.date=ephem.Date(r['date'].replace('-','/').replace('T',' '))
    o.lat=str(loc['latitude']);o.lon=str(loc['longitude']);o.elevation=0;o.pressure=0
    for name,alt,az in r['bodies']:
        star=not hasattr(ephem,name)
        obj=ephem.star(name) if star else getattr(ephem,name)()
        obj.compute(o)
        if name=='Moon':maxphase=max(maxphase,abs(float(obj.phase)/100-r['illumination']))
        d=math.degrees(ephem.separation((math.radians(az),math.radians(alt)),(obj.az,obj.alt)))
        if d>max(out.get(name,[0])):
            worst[name]=[loc['id'],r['date'],round(alt,3),round(math.degrees(obj.alt),3)]
        out.setdefault(name,[]).append(d)
print('PyEphem',ephem.__version__,'locations × dates',len(rows),'n',sum(map(len,out.values())),'moon illumination max Δ',maxphase)
for name,errors in out.items():print(name,'max angular distance',round(max(errors),6),'deg',worst[name])
assert max(max(k)for k in out.values())<.04 and maxphase<.003
