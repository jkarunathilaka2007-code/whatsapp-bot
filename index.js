const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const { Boom } = require('@hapi/boom');

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_baileys');

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true 
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            const shouldReconnect = (lastDisconnect.error instanceof Boom)?.output?.statusCode !== DisconnectReason.loggedOut;
            if (shouldReconnect) connectToWhatsApp();
        } else if (connection === 'open') {
            console.log('Bot සූදානම්! ✅');
        }
    });

    sock.ev.on('messages.upsert', async m => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;

        const sender = msg.key.remoteJid;
        const body = msg.message.conversation || msg.message.extendedTextMessage?.text;

        if (body === '1') {
            await sock.sendMessage(sender, { text: 'වෙබ් අඩවිය: https://beadbound.infinityfreeapp.com' });
        } else if (body === '2') {
            await sock.sendMessage(sender, { text: 'App download: https://beadbound.infinityfreeapp.com/download/folder.php' });
        } else if (body === '3') {
            await sock.sendMessage(sender, { text: 'Register: https://beadbound.infinityfreeapp.com/customer_register.php' });
        } else {
            await sock.sendMessage(sender, { text: 'අංකයක් තෝරන්න:\n1 = Go to website\n2 = Download app\n3 = Register now' });
        }
    });
}

connectToWhatsApp();
