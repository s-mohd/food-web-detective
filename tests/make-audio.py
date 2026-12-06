# يولّد ملفات الصوت بالصوت العصبي البحريني (edge-tts)
import asyncio, json, os, sys
import edge_tts
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = json.load(open(os.path.join(R, 'src/narration.json'), encoding='utf-8'))
OUT = os.path.join(R, 'src/audio'); os.makedirs(OUT, exist_ok=True)
async def one(key, text):
    await edge_tts.Communicate(text, N['voice'], rate='-8%').save(os.path.join(OUT, key + '.mp3'))
async def main():
    for k, t in N['clips'].items(): await one(k, t)
    for v in N['video']: await one(v['id'], v['text'])
asyncio.run(main())
print(sorted(os.listdir(OUT)))
