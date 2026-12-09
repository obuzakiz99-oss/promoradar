# Insert week scenes into motion.html and write voice lines. Usage: python scripts/week-build.py scenes | voice <names...>
import sys,json,re,subprocess,pathlib,importlib.util
spec=importlib.util.spec_from_file_location('ws',pathlib.Path(__file__).with_name('week-spec.py'));ws=importlib.util.module_from_spec(spec);spec.loader.exec_module(ws)
V=ws.V
if sys.argv[1]=='scenes':
    p=pathlib.Path(__file__).with_name('motion.html');s=p.read_text(encoding='utf-8')
    out=''
    for n,(bg,outro,lang,L) in V.items():
        if f'\n{n}:[' in s:continue
        rows=[f"['{t}',{f},2.4,'{bg}',{fx}]" for t,(f,fx),v in L]
        if outro:rows.append(outro)
        out+=f"{n}:[{(','+chr(10)+' ').join(rows)}],\n"
    i=s.find('\npizza:[');s=s[:i+1]+out+s[i+1:];p.write_text(s,encoding='utf-8');print('added',out.count(':[['))
else:
    sys.path.insert(0,str(pathlib.Path.home()/'Documents'/'eleven-voice'))
    import os;os.chdir(pathlib.Path.home()/'Documents'/'eleven-voice')
    from say import api
    import imageio_ffmpeg
    J=[]
    for n in sys.argv[2:]:
        bg,outro,lang,L=V[n];lines=[v for t,f,v in L]
        if outro:lines.append("[friendly] Перевір умови до депозиту!" if lang=='uk' else "[friendly] Check the terms first!")
        for i,t in enumerate(lines):
            f=f'out/{n}{i}'
            if not pathlib.Path(f+'.wav').exists():
                open(f+'.mp3','wb').write(api('/v1/text-to-speech/TX3LPaxmHKxFdv7VOQHJ?output_format=mp3_44100_128',dict(text=t,model_id='eleven_v4',language_code=lang,voice_settings=dict(stability=.5,similarity_boost=.75))))
                subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-y','-loglevel','error','-i',f+'.mp3','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse','-ar','44100','-ac','1','-c:a','pcm_s16le',f+'.wav'],check=True)
            J.append(dict(tag=f'{n}{i}',lang=lang,file=f'C:/Users/gg309/Documents/eleven-voice/{f}.wav',text=re.sub(r'\[.*?\] ?','',t)))
        print(n,len(lines),flush=True)
    for lg in ('uk','en'):
        json.dump([j for j in J if j['lang']==lg],open(f'week-{lg}.json','w',encoding='utf-8'),ensure_ascii=False)
