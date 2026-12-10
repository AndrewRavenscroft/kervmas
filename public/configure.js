/* global microsoftTeams */
microsoftTeams.app.initialize().then(() => {
  microsoftTeams.pages.config.registerOnSaveHandler((saveEvent) => {
    const appUrl = new URL('.', window.location.href).href
    microsoftTeams.pages.config
      .setConfig({ entityId: 'kervmas-channel', contentUrl: appUrl, websiteUrl: appUrl, suggestedDisplayName: 'Kervmas' })
      .then(() => saveEvent.notifySuccess())
      .catch(() => saveEvent.notifyFailure('Could not save the tab.'))
  })
  microsoftTeams.pages.config.setValidityState(true)
})
