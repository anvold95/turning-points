# The Turning Points on an Xbox

The console has to be in Developer Mode (ordinary games do not run until you switch back).

1. On the Xbox: install **Xbox Dev Mode** from the Store and follow it. It needs a Microsoft developer account.
2. The console restarts into Dev Home. Turn on **Remote Access** there. It shows an address such as `https://192.168.1.20:11443`.
3. On a PC in the same network: unzip `TurningPoints-Xbox.zip`, open that address in the browser (accept the warning, it is your own console).
4. **Add** > choose the large `TurningPoints_...` file > Next > add all the other `.appx`/`.msix` files as dependencies > **Start**.
5. In Dev Home, select the app > View details > **App type: Game**. Without this it gets 1 GB of memory; with it, up to 5 GB.
6. Start it.
