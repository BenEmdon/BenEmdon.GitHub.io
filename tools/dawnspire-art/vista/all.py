# every view, then the game's copies: python3 all.py
import os,subprocess,sys; D=os.path.dirname(os.path.abspath(__file__))
P=[subprocess.Popen([sys.executable,D+f'/{f}.py']) for f in('outside','under','temples')]; [p.wait() for p in P]; subprocess.run([sys.executable,D+'/../../dawnspire-play/squeeze.py'])
