// Copyright (c) 2026 COMPUTER. Provided "AS IS" without warranty. See LICENSE for full terms.
'use strict';
const path = require('path');

module.exports = {
    install(ctx) {
        const log           = ctx.use('log');
        const config        = ctx.use('config');
        const registerPanel = ctx.use('ui.registerPanel');

        // Register the settings panel with the UI plugin
        registerPanel('settings', path.join(__dirname, 'panel.html'), 'Settings');

        // WS: settings:get_all -> send all config entries + app/plugin info
        ctx.onMessage('settings:get_all', (socket, _msg) => {
            ctx.reply(socket, {
                type:    'settings:state',
                config:  config.all(),
                app:     ctx.appName,
                version: ctx.appVersion,
                plugins: ctx.loadedPlugins(),
            });
        });

        // WS: settings:set { key, value }
        ctx.onMessage('settings:set', (socket, msg) => {
            if (typeof msg.key !== 'string' || msg.key.trim() === '') {
                ctx.reply(socket, { type: 'error', message: 'settings:set requires a key string' });
                return;
            }
            config.set(msg.key, msg.value);
            log(`settings: config["${msg.key}"] = ${JSON.stringify(msg.value)}`);
            ctx.broadcast({ type: 'settings:changed', key: msg.key, value: msg.value });
        });

        log(`settings plugin loaded`);
    }
};
