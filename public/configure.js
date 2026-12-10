/* global microsoftTeams */
microsoftTeams.app.initialize().then(() => {
  microsoftTeams.pages.config.registerOnSaveHandler((saveEvent) => {
    const origin = window.location.origin
    microsoftTeams.pages.config
      .setConfig({ entityId: 'kervmas-channel', contentUrl: origin + '/', websiteUrl: origin + '/', suggestedDisplayName: 'Kervmas' })
      .then(() => saveEvent.notifySuccess())
      .catch(() => saveEvent.notifyFailure('Could not save the tab.'))
  })
  microsoftTeams.pages.config.setValidityState(true)
})
