// Configuración de Firebase
const firebaseConfig = {
    databaseURL: "https://bases-efsi.firebaseio.com",
    apiKey: "aWZL37FfrieEhLnCGI3d3vJj4keu9MVm6ogDjSJv"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Función para calcular la diferencia en minutos
function calculateTimeDifference(storedTime) {
    const now = new Date();
    
    // Obtener solo la hora del tiempo almacenado
    const time = storedTime.split(' ')[1];
    const [storedHours, storedMinutes] = time.split(':').map(Number);
    
    // Obtener hora actual
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    
    // Calcular diferencia en minutos
    const storedTotalMinutes = storedHours * 60 + storedMinutes;
    const currentTotalMinutes = currentHours * 60 + currentMinutes;
    
    let diffMinutes = currentTotalMinutes - storedTotalMinutes;
    
    // Si la diferencia es negativa, ajustar para el día anterior
    if (diffMinutes < 0) {
        diffMinutes += 1440; // 24 horas en minutos
    }
    
    console.log(`Tiempo almacenado: ${storedTime}`);
    console.log(`Hora actual: ${now.toLocaleString()}`);
    console.log(`Diferencia en minutos: ${diffMinutes}`);
    
    return diffMinutes;
}

// Función para actualizar la tabla
function updateSendersTable(sendersData) {
    const tableBody = document.getElementById('sendersTable');
    tableBody.innerHTML = ''; // Limpiar tabla

    // Crear array de senders con su información
    const sendersArray = Object.entries(sendersData).map(([sender, info]) => ({
        sender,
        time: info.time,
        diffMinutes: calculateTimeDifference(info.time)
    }));

    // Ordenar por diferencia de minutos (mayor a menor)
    sendersArray.sort((a, b) => b.diffMinutes - a.diffMinutes);

    // Crear filas de la tabla ordenadas
    sendersArray.forEach(({sender, time, diffMinutes}) => {
        const isInactive = diffMinutes > 40;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${sender}</td>
            <td>${time}</td>
            <td>${isInactive ? '<span class="flame-icon">🔥 Inactivo</span>' : '<span class="text-success">Activo</span>'}</td>
        `;
        tableBody.appendChild(row);
    });

    // Actualizar la hora de la última actualización
    document.getElementById('updateTime').textContent = new Date().toLocaleTimeString();
}

// Función para actualizar el contador
function updateCountdown() {
    const now = new Date();
    const nextUpdate = new Date(now);
    nextUpdate.setMinutes(Math.ceil(now.getMinutes() / 5) * 5);
    nextUpdate.setSeconds(0);
    nextUpdate.setMilliseconds(0);
    
    if (nextUpdate <= now) {
        nextUpdate.setMinutes(nextUpdate.getMinutes() + 5);
    }
    
    const diffMs = nextUpdate - now;
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffSeconds = Math.floor((diffMs % 60000) / 1000);
    
    document.getElementById('countdown').textContent = 
        `Próxima actualización en: ${diffMinutes}:${diffSeconds.toString().padStart(2, '0')}`;
}

// Escuchar cambios en la base de datos
database.ref('senders').on('value', (snapshot) => {
    const sendersData = snapshot.val();
    if (sendersData) {
        updateSendersTable(sendersData);
    }
});

// Actualizar contador cada segundo
setInterval(updateCountdown, 1000);

// Actualizar datos cada 5 minutos
setInterval(() => {
    const now = new Date();
    if (now.getMinutes() % 5 === 0 && now.getSeconds() === 0) {
        updateSendersTable(database.ref('senders').once('value').then(snapshot => snapshot.val()));
    }
}, 1000); 