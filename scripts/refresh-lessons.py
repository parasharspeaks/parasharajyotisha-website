"""Refresh the public channel shelf, retaining the last successful file on failure."""
import json,re,urllib.request,xml.etree.ElementTree as ET
from pathlib import Path
channel='UC9doQNlSIF9A01gNO4tY9AQ'
def parse(raw):
    root=ET.fromstring(raw)
    ns={'a':'http://www.w3.org/2005/Atom','y':'http://www.youtube.com/xml/schemas/2015'}
    videos=[]
    for entry in root.findall('a:entry',ns):
        key=entry.findtext('y:videoId','',ns)
        title=entry.findtext('a:title','',ns).strip()
        if entry.findtext('y:channelId','',ns)==channel and re.fullmatch('[A-Za-z0-9_-]{11}',key) and title:
            videos.append(dict(id=key,title=title[:160]))
    if not videos:raise ValueError('Empty or unrelated channel feed')
    return videos[:6]
if __name__=='__main__':
    with urllib.request.urlopen('https://www.youtube.com/feeds/videos.xml?channel_id='+channel,timeout=25) as resp:
        videos=parse(resp.read(2000000))
    Path('assets/lessons26.json').write_text(json.dumps(videos,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
