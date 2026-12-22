"""Az esti háttérhang (Hangulat mező): 12 mp egyenletes kávéházi moraj, hallható illesztés nélkül ismételhető.
Futtatás: python3 hatter.py <cafe.mp3>   (sounds-for-focus npm-csomag, audio/places/cafe.mp3)"""
import subprocess,sys
import numpy as np
from scipy.signal import butter,sosfiltfilt
SR,A,H,K=44100,18.2,12.0,2.0
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
x=sosfiltfilt(butter(2,110,'high',fs=SR,output='sos'),x);x=sosfiltfilt(butter(1,2600,'low',fs=SR,output='sos'),x)       # mintha a szomszéd asztalok felől jönne
a,n,k=int(A*SR),int(H*SR),int(K*SR);s=x[a:a+n].copy();t=np.linspace(0,np.pi/2,k)
s[-k:]=s[-k:]*np.cos(t)+x[a-k:a]*np.sin(t)                                                                               # a vége átúszik abba, ami az eleje előtt szólt
s*=.09/np.sqrt((s**2).mean());s=np.tanh(s/.6)*.6
ki=np.concatenate([s[-SR//4:],s,s[:SR//4]])                                                                              # negyed mp ráhagyás a kódoló csúszására
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k',__file__.rsplit('/',2)[0]+'/site/js/este.mp3'],input=ki.astype(np.float32).tobytes(),check=True)
