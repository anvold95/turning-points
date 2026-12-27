T="fontfile=marc.ttf:fontcolor=white:shadowcolor=0x0a2f60@0.85:shadowx=2:shadowy=3:x=(w-tw)/2"
# name in ss dur speed caption from to extra
sc(){ o=$(python3 -c "print(round($4/$5,3))"); e=$(python3 -c "print(round($4/$5-0.12,3))"); a=$(python3 -c "print(round($4/$5-0.3,3))"); ffmpeg -v error -y -ss $3 -t $4 -i $2 -vf "setpts=PTS/$5,scale=720:1280:force_original_aspect_ratio=increase:flags=lanczos,crop=720:1280,unsharp=5:5:0.5,fps=24,drawtext=$T:fontsize=47:y=h*0.10:text='$6':alpha='if(lt(t,$7),0,if(lt(t,$8),min(1,(t-$7)/0.35),max(0,1-(t-$8)/0.35)))'$9,format=yuv420p" -af "atempo=$5,loudnorm=I=-17:TP=-1.5,afade=in:d=0.1,afade=out:st=$a:d=0.3,aresample=48000" -ac 2 -t $o -c:v libx264 -crf 22 -preset medium -video_track_timescale 12288 -c:a aac -b:a 112k tmp_$1.mp4 && mv tmp_$1.mp4 n_$1.mp4; }
sc 1 ibn.mp4 1.3 7.7 1 "A man in Córdoba tried to fly" 0.3 3.6
sc 2 plan.mp4 0.2 6.7 1.1 "You know what he forgot" 0.4 3.4
sc 3 jet.mp4 0.6 7.6 1.1 "Take it home. Make it better" 0.3 3.8
sc 4 vil.mp4 0 10 1.35 "Then build your own world" 0.2 3.6 ",drawtext=$T:fontsize=76:y=h*0.10:text='The Turning Points':alpha='if(lt(t,4.9),0,min(1,(t-4.9)/0.5))'"
for i in 1 2 3 4; do echo "file n_$i.mp4"; done > l2.txt; ffmpeg -v error -y -f concat -safe 0 -i l2.txt -c copy -movflags +faststart trailer2.mp4 && ls -la trailer2.mp4 | awk '{print $5}'; ffprobe -v error -show_entries format=duration -of csv=p=0 trailer2.mp4
