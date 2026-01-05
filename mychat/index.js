const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 1e7 }); // 允许发大图

// 所有的网页代码直接写在这里，方便部署
const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>我的即时聊天室</title>
    <style>
        body { margin: 0; font-family: sans-serif; display: flex; flex-direction: column; height: 100vh; background: #f0f0f0; }
        #msgs { flex: 1; overflow-y: auto; padding: 15px; }
        .m { margin-bottom: 15px; padding: 10px; background: white; border-radius: 8px; max-width: 80%; width: fit-content; word-break: break-all; }
        .m img { max-width: 100%; display: block; border-radius: 4px; }
        #input { display: flex; padding: 10px; background: white; border-top: 1px solid #ddd; }
        input[type="text"] { flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 4px; outline: none; }
        button, label { padding: 10px 15px; background: #07c160; color: white; border: none; border-radius: 4px; margin-left: 5px; cursor: pointer; }
    </style>
</head>
<body>
    <div id="msgs"></div>
    <div id="input">
        <label for="file">📷</label>
        <input type="file" id="file" hidden accept="image/*">
        <input type="text" id="txt" placeholder="输入消息...">
        <button onclick="send()">发送</button>
    </div>
    <script src="/socket.io/socket.io.js"></script>
    <script>
        const socket = io();
        const msgs = document.getElementById('msgs');
        
        socket.on('msg', d => {
            const div = document.createElement('div');
            div.className = 'm';
            div.innerHTML = d.type === 'img' ? '<img src="'+d.val+'">' : d.val;
            msgs.appendChild(div);
            msgs.scrollTop = msgs.scrollHeight;
        });

        function send() {
            const t = document.getElementById('txt');
            if(t.value) { socket.emit('msg', {type:'text', val:t.value}); t.value=''; }
        }

        document.getElementById('file').onchange = function(e) {
            const r = new FileReader();
            r.onload = () => socket.emit('msg', {type:'img', val:r.result});
            r.readAsDataURL(e.target.files[0]);
        };
    </script>
</body>
</html>
`;

app.get('/', (req, res) => res.send(htmlContent));

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server is running!'));