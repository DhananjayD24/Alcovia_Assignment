import { createApp } from './app.js'
import { config } from './config/config.js'

createApp().listen(config.port, config.host, () => console.log('Listening on port', config.port))
