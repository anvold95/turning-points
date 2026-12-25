using System;
using System.Globalization;
using System.Linq;
using System.Text;
using Microsoft.Web.WebView2.Core;
using Windows.ApplicationModel;
using Windows.Gaming.Input;
using Windows.UI.Core;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;
namespace TurningPoints
{
    public sealed partial class MainPage : Page
    {
        readonly DispatcherTimer tick = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(16) };
        string last = "";
        int still;
        static readonly GamepadButtons[] B = { GamepadButtons.A, GamepadButtons.B, GamepadButtons.X, GamepadButtons.Y, GamepadButtons.LeftShoulder, GamepadButtons.RightShoulder, 0, 0, GamepadButtons.View, GamepadButtons.Menu, GamepadButtons.LeftThumbstick, GamepadButtons.RightThumbstick, GamepadButtons.DPadUp, GamepadButtons.DPadDown, GamepadButtons.DPadLeft, GamepadButtons.DPadRight };
        public MainPage()
        {
            InitializeComponent();
            // B belongs to the game; it must not close the app
            SystemNavigationManager.GetForCurrentView().BackRequested += (s, e) => e.Handled = true;
            Loaded += async (s, e) =>
            {
                try
                {
                    await web.EnsureCoreWebView2Async();
                    CoreWebView2 c = web.CoreWebView2;
                    c.Settings.AreDefaultContextMenusEnabled = false;
                    c.Settings.IsStatusBarEnabled = false;
                    c.Settings.IsZoomControlEnabled = false;
                    c.SetVirtualHostNameToFolderMapping("turningpoints.game", Package.Current.InstalledLocation.Path + "\\game", CoreWebView2HostResourceAccessKind.Allow);
                    await c.AddScriptToExecuteOnDocumentCreatedAsync("window.__NATIVE='xbox'");
                    c.ProcessFailed += (o, a) => Say("The game stopped (" + a.ProcessFailedKind + "). Start it again. In Dev Home, set the app type to Game: it then gets more memory.");
                    web.Source = new Uri("https://turningpoints.game/index.html");
                    web.Focus(FocusState.Programmatic);
                    tick.Tick += (o, a) => Pad();
                    tick.Start();
                }
                catch (Exception x) { Say("Could not start: " + x.Message); }
            };
        }
        void Say(string t) { note.Text = t; note.Visibility = Visibility.Visible; web.Visibility = Visibility.Collapsed; }
        // the controller goes straight into the game, in the order browsers use
        void Pad()
        {
            Gamepad g = Gamepad.Gamepads.FirstOrDefault();
            if (g == null || web.CoreWebView2 == null) return;
            GamepadReading r = g.GetCurrentReading();
            StringBuilder s = new StringBuilder("pad:");
            void N(double v) { s.Append(v.ToString("0.##", CultureInfo.InvariantCulture)).Append(','); }
            N(r.LeftThumbstickX); N(-r.LeftThumbstickY); N(r.RightThumbstickX); N(-r.RightThumbstickY);
            for (int i = 0; i < B.Length; i++) N(i == 6 ? r.LeftTrigger : i == 7 ? r.RightTrigger : (r.Buttons & B[i]) != 0 ? 1 : 0);
            string t = s.ToString();
            if (t == last && ++still < 30) return;
            last = t; still = 0;
            web.CoreWebView2.PostWebMessageAsString(t);
        }
    }
}
