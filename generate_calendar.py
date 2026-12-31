"""Run with Python 3.11+, astronomy-engine==2.1.19 and system tzdata."""
import astronomy as a
from datetime import datetime,date,timedelta as td,timezone
from zoneinfo import ZoneInfo
from pathlib import Path
from bisect import bisect_right
out=Path(__file__).parent/'calendar-2027'
out.mkdir(exist_ok=True)
cities={'Dehradun':(30.317,78.032),'Delhi':(28.614,77.209),'Mumbai':(19.076,72.878),'Bengaluru':(12.972,77.595),'Varanasi':(25.318,82.974),'Toronto':(43.653,-79.383,'America/Toronto'),'London':(51.507,-.128,'Europe/London'),'New York':(40.713,-74.006,'America/New_York'),'Dubai':(25.204,55.271,'Asia/Dubai'),'Sydney':(-33.869,151.209,'Australia/Sydney')}
names='Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi Purnima'.split()
def slug(c):return c.lower().replace(' ','-')
def utc(t):return t.Utc().replace(tzinfo=timezone.utc)
def astro(d):return a.Time.Parse(d.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
# Locate every 12 degree elongation crossing, including tithis between sunrises.
t=a.Time.Make(2026,12,25,0,0,0)
i=int(a.MoonPhase(t)//12)+1
edges=[]; ids=[]
for _ in range(390):
 t=a.SearchMoonPhase((i%30)*12,t,2)
 edges.append(utc(t));ids.append(i%30+1)
 i+=1
assert edges[-1].year==2028
def page(city,lat,lon,zone='Asia/Kolkata'):
 z=ZoneInfo(zone); obs=a.Observer(lat,lon,0)
 def clock(t):return (t+td(seconds=30)).astimezone(z).strftime('%H:%M')
 def stamp(t):return (t+td(seconds=30)).astimezone(z).strftime('%d %b %H:%M %Z')
 def span(a,b):return clock(a)+'–'+clock(b)
 def solar(day):
  d=datetime.combine(day,datetime.min.time(),z)
  pair=[utc(a.SearchRiseSet(a.Body.Sun,obs,m,astro(d),1.1)) for m in [a.Direction.Rise,a.Direction.Set]]
  assert all(v.astimezone(z).date()==day for v in pair)
  return pair
 days=[date(2026,12,28)+td(days=k) for k in range(374)]
 sun={d:solar(d) for d in days}
 rows=''; events='';counts=[0]*4
 for d,(r,s) in sun.items():
  if d.year!=2027:continue
  j=ids[bisect_right(edges,r)-1]
  label='Amavasya' if j==30 else 'Purnima' if j==15 else ('Shukla ' if j<15 else 'Krishna ')+names[(j-1)%15]
  length=s-r; k=[1,6,4,5,3,2,7][d.weekday()]
  if d.day==1:
   if d.month>1:rows+='</tbody></table></div></details>'
   rows+=f'<details open id="m{d.month}"><summary>{d:%B}</summary><div><table><thead><tr><th>Date<th>Tithi at sunrise<th>Sunrise<th>Sunset<th>Rahu Kaal<th>Abhijit*</thead><tbody>'
  rows+=f'<tr id="d{d:%m%d}"><th>{d:%d %a}<td>{label}<td>{clock(r)}<td>{clock(s)}<td>{span(r+length*k/8,r+length*(k+1)/8)}<td>{span(r+length*7/15,r+length*8/15)}\n'
 rows+='</tbody></table></div></details>'
 for i,j in enumerate(ids[:-2]):
  if j not in (11,26,13,28,15,30):continue
  start,end=edges[i:i+2]
  if not start.astimezone(z).year<=2027<=end.astimezone(z).year:continue
  kind={11:0,26:0,13:1,28:1,15:2,30:3}[j];counts[kind]+=1
  title=['Ekadashi','Trayodashi','Purnima','Amavasya'][kind]
  if kind<2:title=('Shukla ' if j<15 else 'Krishna ')+title
  extra=''
  if kind<2:
   hits=[d for d,pair in sun.items() if start<=pair[kind]<end]
   extra='Check local tradition'
   if len(hits)==1:
    day=hits[0]
    if kind==1:extra=f'Pradosh at sunset · {day:%d %b}'
    else:
     r,s=sun[day+td(days=1)]
     dw=edges[i+2];lo=max(r,end+(dw-end)/4);hi=min(dw,r+(s-r)/5)
     extra=f'Sunrise fast candidate · {day:%d %b}. '
     extra+=f'Parana · {stamp(lo)}–{clock(hi)}' if end<=r<dw and hi-lo>td(minutes=2) else 'Check Parana locally'
  events+=f'<tr data-kind="{kind}"><th>{title}<td>{stamp(start)}<td>{stamp(end)}<td>{extra}\n'
 assert min(counts)>=12 and rows.count('<tr id=')==365
 nav=' '.join(f'<a href="{slug(c)}.html">{c}</a>' if c!=city else f'<strong>{city}</strong>' for c in cities)
 title=f'{city} Panchang 2027 | Rahu Kaal, Ekadashi &amp; Pradosh'
 body=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="Browse the 2027 Hindu calendar for {city} by date. Local sunrise, Tithi, Rahu Kaal, Abhijit, Ekadashi, Pradosh, Purnima and Amavasya timings.">
<link rel="canonical" href="https://parasharajyotisha.com/calendar-2027/{slug(city)}.html"><link rel="stylesheet" href="calendar.css"><script defer src="calendar.js"></script></head>
<body data-zone="{zone}"><header><a href="../">☀ Parashar Jyotisha</a><a href="../panchang.html">Full daily Panchang →</a></header>
<main><small>HINDU CALENDAR · 2027</small><h1>{city} Panchang</h1><p>Local time · {zone} · 24-hour clock</p><nav aria-label="Change city">{nav}</nav>
<p><a href="#vrat">Vrat &amp; lunar dates ↓</a> · <a href="#method">Calculation notes ↓</a></p>
<form hidden><label>Choose a local date <input type="date" min="2027-01-01" max="2027-12-31" required></label> <button>Show day</button></form>
<h2>Daily timings</h2><p>Scroll tables sideways for all timings. *Abhijit is the calculated midday interval. Wednesday exceptions vary by tradition.</p>{rows}
<h2 id="vrat">Vrat &amp; lunar dates</h2><p>Ekadashi and Pradosh are estimates. Confirm your tradition before fasting. Purnima and Amavasya show exact lunar intervals to the nearest minute.</p>
<label hidden>Show <select><option value="">All lunar dates</option><option value="0">Ekadashi</option><option value="1">Pradosh</option><option value="2">Purnima</option><option value="3">Amavasya</option></select></label>
<div><table><thead><tr><th>Tithi<th>Starts<th>Ends<th>Observance estimate</thead><tbody>{events}</tbody></table></div>
<h2 id="method">How to read these times</h2><p>Calculated with Astronomy Engine 2.1.19 for {lat}°, {lon}° at sea level with local clock changes. The Sun’s upper limb sets the daylight boundaries. Local terrain and other calculation conventions may shift times. Rahu Kaal uses weekday eighths of daylight. Abhijit uses the eighth of fifteen daylight periods.</p>
<p>Each Tithi spans 12° of Moon–Sun elongation. We flag Ekadashi at a single local sunrise and Trayodashi at a single sunset for Pradosh. Skipped or repeated cases need local review. The suggested next-day Parana falls after the first quarter of Dwadashi, within Dwadashi and the first fifth of daylight. Special rules such as Mahadwadashi and Vaishnava fasting are outside this estimate.</p>
<a href="../how-we-calculate-panchang.html">Panchang concepts</a> · <a href="#">Back to top ↑</a></main></body></html>'''
 (out/(slug(city)+'.html')).write_text(body)
 print(city,counts)
for c,args in cities.items():page(c,*args)
