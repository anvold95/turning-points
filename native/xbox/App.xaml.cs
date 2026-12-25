using System;
using Windows.ApplicationModel.Activation;
using Windows.UI.ViewManagement;
using Windows.UI.Xaml;
using Windows.UI.Xaml.Controls;
namespace TurningPoints
{
    sealed partial class App : Application
    {
        public App()
        {
            Environment.SetEnvironmentVariable("WEBVIEW2_DEFAULT_BACKGROUND_COLOR", "FF0B1626");
            Environment.SetEnvironmentVariable("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required --ignore-gpu-blocklist");
            InitializeComponent();
        }
        protected override void OnLaunched(LaunchActivatedEventArgs e)
        {
            // the whole television, right out to the edge
            ApplicationView.GetForCurrentView().SetDesiredBoundsMode(ApplicationViewBoundsMode.UseCoreWindow);
            if (!(Window.Current.Content is Frame f)) { f = new Frame(); Window.Current.Content = f; }
            if (f.Content == null) f.Navigate(typeof(MainPage));
            Window.Current.Activate();
        }
    }
}
