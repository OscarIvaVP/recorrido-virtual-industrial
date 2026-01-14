// Variables globales
let scene, camera, renderer, controls;
let clock, delta;
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let canJump = false;
let prevTime = performance.now();
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();
let isRunning = false;
let interactiveObjects = [];
let nearestObject = null;
let currentArea = 'reception';

// Configuración
const WALK_SPEED = 50;
const RUN_SPEED = 100;
const PLAYER_HEIGHT = 10;

// ============================================
// SISTEMA DE TEXTURAS Y MATERIALES PBR
// ============================================

// Texture Loader
const textureLoader = new THREE.TextureLoader();

// Librería de Materiales Predefinidos
const Materials = {
    // Metales industriales
    metalPainted: null,
    metalBrushed: null,
    metalRusty: null,
    steelPolished: null,
    aluminum: null,

    // Plásticos
    plasticRough: null,
    plasticGlossy: null,

    // Otros
    concrete: null,
    rubber: null,
    glass: null,
    screen: null,
    wood: null,

    // Función de inicialización
    init: function() {
        // Metal Pintado (Máquinas industriales)
        this.metalPainted = new THREE.MeshStandardMaterial({
            color: 0x2C3E50,
            metalness: 0.8,
            roughness: 0.4,
            envMapIntensity: 1.0
        });

        // Metal Cepillado (Acero inoxidable)
        this.metalBrushed = new THREE.MeshStandardMaterial({
            color: 0xAAAAAA,
            metalness: 0.9,
            roughness: 0.3,
            envMapIntensity: 1.2
        });

        // Metal Oxidado
        this.metalRusty = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            metalness: 0.6,
            roughness: 0.9,
            envMapIntensity: 0.5
        });

        // Acero Pulido
        this.steelPolished = new THREE.MeshStandardMaterial({
            color: 0xC0C0C0,
            metalness: 1.0,
            roughness: 0.1,
            envMapIntensity: 1.5
        });

        // Aluminio
        this.aluminum = new THREE.MeshStandardMaterial({
            color: 0xD3D3D3,
            metalness: 0.85,
            roughness: 0.25,
            envMapIntensity: 1.0
        });

        // Plástico Rugoso (Carcasas)
        this.plasticRough = new THREE.MeshStandardMaterial({
            color: 0x2C3E50,
            metalness: 0.0,
            roughness: 0.7,
            envMapIntensity: 0.3
        });

        // Plástico Brillante
        this.plasticGlossy = new THREE.MeshStandardMaterial({
            color: 0x34495E,
            metalness: 0.1,
            roughness: 0.2,
            envMapIntensity: 0.5
        });

        // Concreto
        this.concrete = new THREE.MeshStandardMaterial({
            color: 0x808080,
            metalness: 0.0,
            roughness: 0.9,
            envMapIntensity: 0.2
        });

        // Caucho/Goma
        this.rubber = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            metalness: 0.0,
            roughness: 0.95,
            envMapIntensity: 0.1
        });

        // Vidrio
        this.glass = new THREE.MeshStandardMaterial({
            color: 0x88CCFF,
            metalness: 0.1,
            roughness: 0.05,
            transparent: true,
            opacity: 0.4,
            envMapIntensity: 1.0
        });

        // Pantallas/Displays
        this.screen = function(color, emissiveColor) {
            return new THREE.MeshStandardMaterial({
                color: color,
                emissive: emissiveColor,
                emissiveIntensity: 0.6,
                metalness: 0.0,
                roughness: 0.3
            });
        };

        // Madera
        this.wood = new THREE.MeshStandardMaterial({
            color: 0x8B4513,
            metalness: 0.0,
            roughness: 0.8,
            envMapIntensity: 0.3
        });
    }
};

// Función para crear textura procedural de metal rayado
function createBrushedMetalTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Fondo base
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 512, 512);

    // Rayones verticales aleatorios
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * 512;
        const alpha = Math.random() * 0.3;
        ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? 255 : 0}, ${Math.random() > 0.5 ? 255 : 0}, ${Math.random() > 0.5 ? 255 : 0}, ${alpha})`;
        ctx.lineWidth = Math.random() * 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + (Math.random() - 0.5) * 10, 512);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);

    return texture;
}

// Función para crear textura procedural de concreto
function createConcreteTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Fondo gris
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);

    // Ruido para simular textura de concreto
    const imageData = ctx.getImageData(0, 0, 512, 512);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 50;
        data[i] += noise;     // R
        data[i + 1] += noise; // G
        data[i + 2] += noise; // B
    }

    ctx.putImageData(imageData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);

    return texture;
}

// Función para crear textura de rejilla metálica
function createMetalGridTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Fondo oscuro
    ctx.fillStyle = '#333333';
    ctx.fillRect(0, 0, 512, 512);

    // Rejilla
    ctx.strokeStyle = '#666666';
    ctx.lineWidth = 2;

    for (let i = 0; i < 512; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    return texture;
}

// Función para crear textura de pantalla LCD
function createLCDTexture(color = '#00FF00') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Fondo de color
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 256, 256);

    // Líneas de escaneo sutiles
    for (let i = 0; i < 256; i += 4) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, i, 256, 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
}

// Función para crear textura con etiquetas de advertencia
function createWarningStripeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Franjas amarillas y negras
    const stripeWidth = 64;
    for (let i = 0; i < 512; i += stripeWidth * 2) {
        ctx.fillStyle = '#FFFF00';
        ctx.fillRect(i, 0, stripeWidth, 512);
        ctx.fillStyle = '#000000';
        ctx.fillRect(i + stripeWidth, 0, stripeWidth, 512);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(0.5, 0.5);

    return texture;
}

// Información de las áreas
const areaPositions = {
    reception: { x: 0, z: 0 },
    production: { x: -80, z: -80 },
    assembly: { x: 80, z: -80 },
    quality: { x: 80, z: 80 },
    warehouse: { x: -80, z: 80 },
    maintenance: { x: 0, z: 150 },
    offices: { x: 0, z: -150 }
};

const areaNames = {
    reception: 'Área de Recepción',
    production: 'Área de Producción',
    assembly: 'Área de Ensamblaje',
    quality: 'Control de Calidad',
    warehouse: 'Almacén',
    maintenance: 'Mantenimiento',
    offices: 'Oficinas Administrativas'
};

// Base de datos de información de equipos
const equipmentInfo = {
    cnc_machine: {
        title: 'Centro de Mecanizado CNC',
        content: `
            <p><strong>Descripción:</strong> Máquina de Control Numérico Computarizado para mecanizado de precisión.</p>
            <ul>
                <li><strong>Función:</strong> Corte, fresado y perforación de piezas metálicas con alta precisión</li>
                <li><strong>Capacidad:</strong> 3000 RPM, precisión de 0.01mm</li>
                <li><strong>Aplicaciones:</strong> Fabricación de componentes mecánicos complejos</li>
                <li><strong>Mantenimiento:</strong> Lubricación semanal, calibración mensual</li>
                <li><strong>Seguridad:</strong> Requiere protección ocular y auditiva</li>
            </ul>
        `
    },
    assembly_robot: {
        title: 'Robot de Ensamblaje Industrial',
        content: `
            <p><strong>Descripción:</strong> Brazo robótico de 6 ejes para ensamblaje automatizado.</p>
            <ul>
                <li><strong>Función:</strong> Ensamblaje automatizado de productos con alta repetibilidad</li>
                <li><strong>Capacidad:</strong> Carga útil de 20kg, alcance de 2.5m</li>
                <li><strong>Velocidad:</strong> 60 ciclos por minuto</li>
                <li><strong>Programación:</strong> Controlado por PLC con interfaz táctil</li>
                <li><strong>Beneficios:</strong> Incrementa productividad en 300%, reduce errores humanos</li>
            </ul>
        `
    },
    conveyor: {
        title: 'Sistema de Transporte por Banda',
        content: `
            <p><strong>Descripción:</strong> Sistema de transporte continuo para movimiento de materiales.</p>
            <ul>
                <li><strong>Función:</strong> Transporte de materiales entre estaciones de trabajo</li>
                <li><strong>Velocidad:</strong> Variable de 0.5 a 2 m/s</li>
                <li><strong>Capacidad:</strong> 500 kg/m</li>
                <li><strong>Sensores:</strong> Detectores de posición y sobrecarga</li>
                <li><strong>Eficiencia:</strong> Reduce tiempo de transporte en 70%</li>
            </ul>
        `
    },
    quality_station: {
        title: 'Estación de Control de Calidad',
        content: `
            <p><strong>Descripción:</strong> Centro de inspección con instrumentos de medición de precisión.</p>
            <ul>
                <li><strong>Equipamiento:</strong> CMM (Máquina de Medición por Coordenadas), micrómetros, calibradores</li>
                <li><strong>Precisión:</strong> Hasta 0.001mm</li>
                <li><strong>Inspección:</strong> Dimensional, visual, funcional</li>
                <li><strong>Normas:</strong> ISO 9001:2015, Six Sigma</li>
                <li><strong>Documentación:</strong> Sistema digital de trazabilidad</li>
            </ul>
        `
    },
    forklift: {
        title: 'Montacargas Industrial',
        content: `
            <p><strong>Descripción:</strong> Vehículo motorizado para manejo de materiales pesados.</p>
            <ul>
                <li><strong>Capacidad:</strong> 2500 kg</li>
                <li><strong>Altura máxima:</strong> 6 metros</li>
                <li><strong>Tipo:</strong> Eléctrico, cero emisiones</li>
                <li><strong>Seguridad:</strong> Requiere certificación de operador</li>
                <li><strong>Mantenimiento:</strong> Inspección diaria pre-operacional</li>
            </ul>
        `
    },
    press: {
        title: 'Prensa Hidráulica',
        content: `
            <p><strong>Descripción:</strong> Máquina de conformado por presión hidráulica.</p>
            <ul>
                <li><strong>Capacidad:</strong> 500 toneladas de fuerza</li>
                <li><strong>Aplicaciones:</strong> Estampado, doblado, embutido de metales</li>
                <li><strong>Control:</strong> Sistema CNC con múltiples programas</li>
                <li><strong>Seguridad:</strong> Cortina de luz, botón de parada de emergencia</li>
                <li><strong>Productividad:</strong> 30 piezas por hora</li>
            </ul>
        `
    },
    compressor: {
        title: 'Compresor de Aire Industrial',
        content: `
            <p><strong>Descripción:</strong> Sistema de generación de aire comprimido para herramientas neumáticas.</p>
            <ul>
                <li><strong>Presión:</strong> 8-10 bar</li>
                <li><strong>Caudal:</strong> 500 L/min</li>
                <li><strong>Función:</strong> Alimentar herramientas y sistemas neumáticos de la planta</li>
                <li><strong>Tratamiento:</strong> Incluye secador y filtros de aire</li>
                <li><strong>Mantenimiento:</strong> Drenaje diario, cambio de filtros mensual</li>
            </ul>
        `
    },
    warehouse_rack: {
        title: 'Sistema de Almacenamiento Vertical',
        content: `
            <p><strong>Descripción:</strong> Estanterías industriales de alta densidad.</p>
            <ul>
                <li><strong>Capacidad:</strong> 2000 kg por nivel</li>
                <li><strong>Configuración:</strong> Sistema FIFO (First In, First Out)</li>
                <li><strong>Gestión:</strong> WMS (Warehouse Management System)</li>
                <li><strong>Trazabilidad:</strong> Códigos de barras y RFID</li>
                <li><strong>Optimización:</strong> Maximiza uso de espacio vertical</li>
            </ul>
        `
    }
};

// Inicialización
function init() {
    // Inicializar sistema de materiales PBR
    Materials.init();

    // Escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 0, 500);

    // Cámara
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, PLAYER_HEIGHT, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    // Clock
    clock = new THREE.Clock();

    // Controles
    controls = new THREE.PointerLockControls(camera, document.body);

    // Eventos de controles
    document.getElementById('start-btn').addEventListener('click', function () {
        controls.lock();
    });

    controls.addEventListener('lock', function () {
        document.getElementById('info-panel').style.display = 'none';
        document.getElementById('hud').style.display = 'block';
    });

    controls.addEventListener('unlock', function () {
        // Panel se puede mostrar con ESC
    });

    scene.add(controls.getObject());

    // Crear el entorno
    createEnvironment();
    createLighting();
    createReceptionArea();
    createProductionArea();
    createAssemblyArea();
    createQualityControlArea();
    createWarehouseArea();
    createMaintenanceArea();
    createOfficesArea();
    createSignage();

    // Mostrar información de objetos interactivos
    console.log('========================================');
    console.log('SISTEMA DE INTERACCIÓN INICIALIZADO');
    console.log('========================================');
    console.log(`Total de objetos interactivos: ${interactiveObjects.length}`);
    console.log('Tipos de equipos disponibles:');
    interactiveObjects.forEach((obj, index) => {
        console.log(`  ${index + 1}. ${obj.type} en posición (${obj.position.x.toFixed(1)}, ${obj.position.z.toFixed(1)})`);
    });
    console.log('Distancia de detección: 20 unidades');
    console.log('Controles: Acércate a un equipo y presiona E');
    console.log('========================================');

    // Event Listeners
    setupEventListeners();

    // ⭐ NUEVO: Inicializar efectos visuales
    initializeVisualEffects();

    // Ocultar pantalla de carga
    setTimeout(() => {
        document.getElementById('loading-screen').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loading-screen').style.display = 'none';
        }, 500);
    }, 2000);

    // Iniciar animación
    animate();
}

// Crear entorno base
function createEnvironment() {
    // Suelo de la planta con textura de concreto
    const floorGeometry = new THREE.PlaneGeometry(400, 400);
    const concreteTexture = createConcreteTexture();
    const floorMaterial = new THREE.MeshStandardMaterial({
        map: concreteTexture,
        color: 0x888888,
        roughness: 0.85,
        metalness: 0.1,
        envMapIntensity: 0.3
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Líneas de seguridad en el suelo
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xFFFF00, linewidth: 2 });

    // Líneas horizontales
    for (let i = -200; i <= 200; i += 40) {
        const points = [];
        points.push(new THREE.Vector3(-200, 0.1, i));
        points.push(new THREE.Vector3(200, 0.1, i));
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scene.add(line);
    }

    // Líneas verticales
    for (let i = -200; i <= 200; i += 40) {
        const points = [];
        points.push(new THREE.Vector3(i, 0.1, -200));
        points.push(new THREE.Vector3(i, 0.1, 200));
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(lineGeometry, lineMaterial);
        scene.add(line);
    }

    // Paredes exteriores
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xCCCCCC,
        roughness: 0.9
    });

    // Pared Norte
    const wallNorth = createWall(400, 30, 2, wallMaterial);
    wallNorth.position.set(0, 15, -200);
    scene.add(wallNorth);

    // Pared Sur
    const wallSouth = createWall(400, 30, 2, wallMaterial);
    wallSouth.position.set(0, 15, 200);
    scene.add(wallSouth);

    // Pared Este
    const wallEast = createWall(2, 30, 400, wallMaterial);
    wallEast.position.set(200, 15, 0);
    scene.add(wallEast);

    // Pared Oeste
    const wallWest = createWall(2, 30, 400, wallMaterial);
    wallWest.position.set(-200, 15, 0);
    scene.add(wallWest);

    // Techo con vigas
    createCeiling();

    // Pilares estructurales
    createPillars();
}

function createWall(width, height, depth, material) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}

function createCeiling() {
    // Vigas del techo
    const beamMaterial = new THREE.MeshStandardMaterial({
        color: 0x404040,
        metalness: 0.7,
        roughness: 0.3
    });

    for (let i = -180; i <= 180; i += 60) {
        const beam = new THREE.Mesh(
            new THREE.BoxGeometry(400, 2, 3),
            beamMaterial
        );
        beam.position.set(0, 28, i);
        beam.castShadow = true;
        scene.add(beam);
    }

    for (let i = -180; i <= 180; i += 60) {
        const beam = new THREE.Mesh(
            new THREE.BoxGeometry(3, 2, 400),
            beamMaterial
        );
        beam.position.set(i, 28, 0);
        beam.castShadow = true;
        scene.add(beam);
    }
}

function createPillars() {
    const pillarMaterial = new THREE.MeshStandardMaterial({
        color: 0x505050,
        metalness: 0.6,
        roughness: 0.4
    });

    const positions = [
        [-160, -160], [-160, -80], [-160, 0], [-160, 80], [-160, 160],
        [-80, -160], [-80, 160],
        [0, -160], [0, 160],
        [80, -160], [80, 160],
        [160, -160], [160, -80], [160, 0], [160, 80], [160, 160]
    ];

    positions.forEach(pos => {
        const pillar = new THREE.Mesh(
            new THREE.CylinderGeometry(2, 2, 30, 8),
            pillarMaterial
        );
        pillar.position.set(pos[0], 15, pos[1]);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        scene.add(pillar);
    });
}

// ============================================
// ILUMINACIÓN AVANZADA CON EFECTOS REALISTAS
// ============================================

function createLighting() {
    // ===== LUZ AMBIENTAL SUAVE =====
    const ambientLight = new THREE.AmbientLight(0xB0C4DE, 0.3);
    scene.add(ambientLight);

    // ===== LUZ HEMISFÉRICA (Simulación de luz indirecta) =====
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
    hemiLight.position.set(0, 50, 0);
    scene.add(hemiLight);

    // ===== LUZ PRINCIPAL DIRECCIONAL (Sol a través de ventanas) =====
    const sunLight = new THREE.DirectionalLight(0xFFF5E6, 0.7);
    sunLight.position.set(150, 100, 80);
    sunLight.castShadow = true;

    // Sombras de ALTA CALIDAD
    sunLight.shadow.mapSize.width = 4096;  // ⬆️ Aumentado de 2048
    sunLight.shadow.mapSize.height = 4096; // ⬆️ Mayor resolución
    sunLight.shadow.camera.left = -220;
    sunLight.shadow.camera.right = 220;
    sunLight.shadow.camera.top = 220;
    sunLight.shadow.camera.bottom = -220;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 600;
    sunLight.shadow.bias = -0.0001;  // Reduce shadow acne
    sunLight.shadow.radius = 2;      // Sombras más suaves
    scene.add(sunLight);

    // ===== LUCES LED INDUSTRIALES EN EL TECHO =====
    const lightPositions = [
        [-120, -120], [-120, 0], [-120, 120],
        [0, -120], [0, 0], [0, 120],
        [120, -120], [120, 0], [120, 120]
    ];

    lightPositions.forEach((pos, index) => {
        // Luz puntual LED con color cálido
        const light = new THREE.PointLight(0xFFE6CC, 1.2, 120);
        light.position.set(pos[0], 25, pos[1]);
        light.castShadow = true;
        light.shadow.mapSize.width = 1024;
        light.shadow.mapSize.height = 1024;
        light.shadow.bias = -0.0005;
        light.decay = 2; // Caída de luz realista
        scene.add(light);

        // Modelo de lámpara LED industrial
        const lampGroup = new THREE.Group();

        // Carcasa de la lámpara
        const lampHousing = new THREE.Mesh(
            new THREE.CylinderGeometry(1.5, 3.5, 2.5, 16),
            new THREE.MeshStandardMaterial({
                color: 0x2C3E50,
                metalness: 0.8,
                roughness: 0.3
            })
        );
        lampGroup.add(lampHousing);

        // Difusor LED (parte que emite luz)
        const ledPanel = new THREE.Mesh(
            new THREE.CylinderGeometry(3, 3, 0.3, 16),
            new THREE.MeshStandardMaterial({
                color: 0xFFFFFF,
                emissive: 0xFFE6CC,
                emissiveIntensity: 0.8,
                metalness: 0.1,
                roughness: 0.2
            })
        );
        ledPanel.position.y = -1.3;
        lampGroup.add(ledPanel);

        // Reflector interno (aumenta realismo)
        const reflector = new THREE.Mesh(
            new THREE.CylinderGeometry(2.5, 2, 1, 16),
            new THREE.MeshStandardMaterial({
                color: 0xFFFFFF,
                metalness: 0.95,
                roughness: 0.05,
                emissive: 0xFFE6CC,
                emissiveIntensity: 0.3
            })
        );
        reflector.position.y = -0.5;
        lampGroup.add(reflector);

        lampGroup.position.set(pos[0], 27, pos[1]);
        lampGroup.castShadow = true;
        scene.add(lampGroup);

        // SpotLight adicional para efecto de cono de luz (opcional)
        const spotlight = new THREE.SpotLight(0xFFE6CC, 0.4, 100, Math.PI / 6, 0.5);
        spotlight.position.set(pos[0], 25, pos[1]);
        spotlight.target.position.set(pos[0], 0, pos[1]);
        spotlight.castShadow = false; // Ahorra rendimiento
        scene.add(spotlight);
        scene.add(spotlight.target);
    });

    // ===== LUCES ADICIONALES EN ÁREAS ESPECÍFICAS =====

    // Luz focal en área de producción
    const productionLight = new THREE.SpotLight(0xffffff, 1.5, 80, Math.PI / 4, 0.3);
    productionLight.position.set(-80, 20, -80);
    productionLight.castShadow = true;
    productionLight.shadow.mapSize.width = 2048;
    productionLight.shadow.mapSize.height = 2048;
    scene.add(productionLight);

    // Luz focal en área de calidad
    const qualityLight = new THREE.SpotLight(0xE8F4FF, 1.8, 60, Math.PI / 5, 0.2);
    qualityLight.position.set(80, 18, 80);
    qualityLight.castShadow = true;
    scene.add(qualityLight);

    // Luz ambiental extra en almacén (menos luz)
    const warehouseLight = new THREE.PointLight(0xFFE6CC, 0.8, 90);
    warehouseLight.position.set(-80, 20, 80);
    scene.add(warehouseLight);
}

// Área de Recepción
function createReceptionArea() {
    const x = 0, z = 0;

    // Escritorio de recepción
    const desk = createDesk();
    desk.position.set(x, 0, z - 10);
    scene.add(desk);

    // Sillas de espera
    for (let i = 0; i < 4; i++) {
        const chair = createChair();
        chair.position.set(x - 15 + i * 10, 0, z + 10);
        scene.add(chair);
    }

    // Planta decorativa
    const plant = createPlant();
    plant.position.set(x + 20, 0, z - 10);
    scene.add(plant);

    // Panel informativo
    const infoBoard = createInfoBoard();
    infoBoard.position.set(x, 5, z - 20);
    scene.add(infoBoard);
}

// Área de Producción
function createProductionArea() {
    const x = -80, z = -80;

    // Máquinas CNC
    for (let i = 0; i < 3; i++) {
        const cnc = createCNCMachine();
        cnc.position.set(x + i * 30, 0, z);
        scene.add(cnc);

        addInteractiveObject(cnc, 'cnc_machine', cnc.position);
    }

    // Prensas hidráulicas
    for (let i = 0; i < 2; i++) {
        const press = createPress();
        press.position.set(x + 15 + i * 30, 0, z + 30);
        scene.add(press);

        addInteractiveObject(press, 'press', press.position);
    }

    // Bandas transportadoras
    const conveyor1 = createConveyorBelt(50);
    conveyor1.position.set(x, 0, z + 50);
    scene.add(conveyor1);
    addInteractiveObject(conveyor1, 'conveyor', conveyor1.position);

    // Carros de herramientas
    for (let i = 0; i < 3; i++) {
        const cart = createToolCart();
        cart.position.set(x - 20, 0, z + i * 25);
        scene.add(cart);
    }

    // Compresor de aire
    const compressor = createCompressor();
    compressor.position.set(x - 30, 0, z + 60);
    scene.add(compressor);
    addInteractiveObject(compressor, 'compressor', compressor.position);
}

// Área de Ensamblaje
function createAssemblyArea() {
    const x = 80, z = -80;

    // Robots de ensamblaje
    for (let i = 0; i < 3; i++) {
        const robot = createAssemblyRobot();
        robot.position.set(x - 20 + i * 20, 0, z);
        scene.add(robot);

        addInteractiveObject(robot, 'assembly_robot', robot.position);
    }

    // Mesas de trabajo
    for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 2; j++) {
            const table = createWorkTable();
            table.position.set(x - 30 + i * 20, 0, z + 30 + j * 15);
            scene.add(table);
        }
    }

    // Banda transportadora circular
    const conveyorCircle = createConveyorBelt(60);
    conveyorCircle.position.set(x, 0, z + 50);
    conveyorCircle.rotation.y = Math.PI / 2;
    scene.add(conveyorCircle);

    // Estaciones de soldadura
    for (let i = 0; i < 2; i++) {
        const weldingStation = createWeldingStation();
        weldingStation.position.set(x + 30, 0, z + 20 + i * 25);
        scene.add(weldingStation);
    }
}

// Área de Control de Calidad
function createQualityControlArea() {
    const x = 80, z = 80;

    // Estaciones de inspección
    for (let i = 0; i < 3; i++) {
        const station = createQualityStation();
        station.position.set(x - 20 + i * 20, 0, z);
        scene.add(station);

        addInteractiveObject(station, 'quality_station', station.position);
    }

    // Mesa con instrumentos de medición
    const measuringTable = createMeasuringTable();
    measuringTable.position.set(x, 0, z + 30);
    scene.add(measuringTable);

    // Microscopio industrial
    const microscope = createMicroscope();
    microscope.position.set(x - 25, 4, z + 30);
    scene.add(microscope);

    // Computadoras de análisis
    for (let i = 0; i < 3; i++) {
        const computer = createComputer();
        computer.position.set(x + 20, 4, z + 10 + i * 15);
        scene.add(computer);
    }
}

// Área de Almacén
function createWarehouseArea() {
    const x = -80, z = 80;

    // Estanterías industriales
    for (let i = 0; i < 5; i++) {
        for (let j = 0; j < 3; j++) {
            const rack = createWarehouseRack();
            rack.position.set(x - 30 + j * 20, 0, z - 40 + i * 20);
            scene.add(rack);

            if (i === 0 && j === 0) {
                addInteractiveObject(rack, 'warehouse_rack', rack.position);
            }
        }
    }

    // Montacargas
    const forklift1 = createForklift();
    forklift1.position.set(x + 20, 0, z);
    scene.add(forklift1);
    addInteractiveObject(forklift1, 'forklift', forklift1.position);

    const forklift2 = createForklift();
    forklift2.position.set(x + 30, 0, z + 20);
    forklift2.rotation.y = Math.PI / 2;
    scene.add(forklift2);

    // Pallets con cajas
    for (let i = 0; i < 6; i++) {
        const pallet = createPallet();
        pallet.position.set(x + 25, 0, z - 30 + i * 10);
        scene.add(pallet);
    }

    // Zona de carga/descarga
    const loadingDock = createLoadingDock();
    loadingDock.position.set(x - 40, 0, z + 40);
    scene.add(loadingDock);
}

// Área de Mantenimiento
function createMaintenanceArea() {
    const x = 0, z = 150;

    // Banco de trabajo
    const workbench = createWorkbench();
    workbench.position.set(x, 0, z);
    scene.add(workbench);

    // Armarios de herramientas
    for (let i = 0; i < 4; i++) {
        const cabinet = createToolCabinet();
        cabinet.position.set(x - 30 + i * 20, 0, z - 20);
        scene.add(cabinet);
    }

    // Compresor de servicio
    const serviceCompressor = createCompressor();
    serviceCompressor.position.set(x + 30, 0, z);
    scene.add(serviceCompressor);

    // Mesa de soldadura
    const weldingTable = createWeldingStation();
    weldingTable.position.set(x - 20, 0, z + 15);
    scene.add(weldingTable);

    // Equipo de pruebas
    const testEquipment = createTestEquipment();
    testEquipment.position.set(x + 20, 0, z + 15);
    scene.add(testEquipment);
}

// Área de Oficinas
function createOfficesArea() {
    const x = 0, z = -150;

    // Cubículos
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const cubicle = createCubicle();
            cubicle.position.set(x - 30 + i * 30, 0, z - 20 + j * 15);
            scene.add(cubicle);
        }
    }

    // Sala de reuniones
    const conferenceRoom = createConferenceRoom();
    conferenceRoom.position.set(x + 40, 0, z);
    scene.add(conferenceRoom);

    // Impresora/copiadora
    const printer = createPrinter();
    printer.position.set(x - 40, 0, z + 20);
    scene.add(printer);
}

// Funciones de creación de objetos 3D

function createCNCMachine() {
    const group = new THREE.Group();

    // Base con textura de metal pintado
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0x2C3E50,
        metalness: 0.85,
        roughness: 0.35,
        envMapIntensity: 1.2
    });
    const base = new THREE.Mesh(
        new THREE.BoxGeometry(8, 2, 6),
        baseMaterial
    );
    base.position.y = 1;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Cuerpo principal con metal cepillado
    const brushedTexture = createBrushedMetalTexture();
    const bodyMaterial = new THREE.MeshStandardMaterial({
        map: brushedTexture,
        color: 0x34495E,
        metalness: 0.75,
        roughness: 0.3,
        envMapIntensity: 1.0
    });
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(6, 6, 5),
        bodyMaterial
    );
    body.position.y = 5;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Ventana de protección con vidrio realista
    const windowMaterial = Materials.glass.clone();
    windowMaterial.color = new THREE.Color(0x88CCEE);
    windowMaterial.opacity = 0.35;
    const window = new THREE.Mesh(
        new THREE.BoxGeometry(5, 4, 0.2),
        windowMaterial
    );
    window.position.set(0, 5, 2.6);
    group.add(window);

    // Marco de la ventana
    const frameMaterial = Materials.aluminum;
    const frameTop = new THREE.Mesh(
        new THREE.BoxGeometry(5.2, 0.2, 0.3),
        frameMaterial
    );
    frameTop.position.set(0, 7.1, 2.6);
    group.add(frameTop);

    const frameBottom = frameTop.clone();
    frameBottom.position.set(0, 2.9, 2.6);
    group.add(frameBottom);

    // Panel de control con plástico rugoso
    const panelMaterial = Materials.plasticRough.clone();
    panelMaterial.color = new THREE.Color(0x2C3E50);
    const panel = new THREE.Mesh(
        new THREE.BoxGeometry(2, 3, 0.3),
        panelMaterial
    );
    panel.position.set(-4, 4, 0);
    panel.rotation.y = Math.PI / 2;
    panel.castShadow = true;
    group.add(panel);

    // Pantalla con textura LCD
    const lcdTexture = createLCDTexture('#00FF00');
    const screenMaterial = Materials.screen(0x00FF00, 0x00FF00);
    screenMaterial.map = lcdTexture;
    const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 0.1),
        screenMaterial
    );
    screen.position.set(-4.2, 5, 0);
    screen.rotation.y = Math.PI / 2;
    group.add(screen);

    // Borde de pantalla
    const screenBezelMaterial = Materials.plasticGlossy;
    const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 1.7, 0.15),
        screenBezelMaterial
    );
    bezel.position.set(-4.15, 5, 0);
    bezel.rotation.y = Math.PI / 2;
    group.add(bezel);

    // Luces indicadoras LED
    const greenLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0x00FF00,
            emissive: 0x00FF00,
            emissiveIntensity: 1.5,
            metalness: 0.0,
            roughness: 0.2
        })
    );
    greenLight.position.set(-4.2, 3, 0.5);
    group.add(greenLight);

    // Luz amarilla de advertencia
    const yellowLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xFFAA00,
            emissive: 0xFFAA00,
            emissiveIntensity: 0.8,
            metalness: 0.0,
            roughness: 0.2
        })
    );
    yellowLight.position.set(-4.2, 3, 0);
    group.add(yellowLight);

    // Botón de emergencia rojo
    const emergencyButton = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16),
        new THREE.MeshStandardMaterial({
            color: 0xFF0000,
            emissive: 0xFF0000,
            emissiveIntensity: 0.3,
            metalness: 0.1,
            roughness: 0.4
        })
    );
    emergencyButton.position.set(-4.2, 2.5, 0.5);
    emergencyButton.rotation.z = Math.PI / 2;
    group.add(emergencyButton);

    // Rejilla de ventilación
    const ventMaterial = Materials.metalBrushed.clone();
    ventMaterial.map = createMetalGridTexture();
    const vent = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 0.1),
        ventMaterial
    );
    vent.position.set(0, 2, -2.5);
    group.add(vent);

    // Etiqueta de advertencia
    const warningTexture = createWarningStripeTexture();
    const warningMaterial = new THREE.MeshStandardMaterial({
        map: warningTexture,
        roughness: 0.6,
        metalness: 0.0
    });
    const warningStripe = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.3, 0.1),
        warningMaterial
    );
    warningStripe.position.set(0, 0.5, 3.05);
    group.add(warningStripe);

    return group;
}

function createAssemblyRobot() {
    const group = new THREE.Group();

    // Base con metal pintado rojo
    const baseMaterial = new THREE.MeshStandardMaterial({
        color: 0xE74C3C,
        metalness: 0.8,
        roughness: 0.25,
        envMapIntensity: 1.0
    });
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 3, 2, 16),
        baseMaterial
    );
    base.position.y = 1;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Placa base con textura metálica
    const plateTexture = createBrushedMetalTexture();
    const plateMaterial = Materials.steelPolished.clone();
    plateMaterial.map = plateTexture;
    const basePlate = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.2, 0.3, 16),
        plateMaterial
    );
    basePlate.position.y = 0.15;
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    group.add(basePlate);

    // Brazo inferior con acabado naranja industrial
    const armMaterial = new THREE.MeshStandardMaterial({
        color: 0xF39C12,
        metalness: 0.85,
        roughness: 0.15,
        envMapIntensity: 1.2
    });
    const lowerArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 6, 16),
        armMaterial
    );
    lowerArm.position.set(0, 5, 0);
    lowerArm.rotation.z = Math.PI / 6;
    lowerArm.castShadow = true;
    group.add(lowerArm);

    // Articulación con acero pulido
    const joint = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 32, 32),
        Materials.steelPolished
    );
    joint.position.set(0, 7.5, 0);
    joint.castShadow = true;
    group.add(joint);

    // Anillo de articulación
    const jointRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.8, 0.1, 16, 32),
        Materials.aluminum
    );
    jointRing.position.set(0, 7.5, 0);
    group.add(jointRing);

    // Brazo superior
    const upperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 5, 16),
        armMaterial
    );
    upperArm.position.set(0, 10, 0);
    upperArm.rotation.z = -Math.PI / 4;
    upperArm.castShadow = true;
    group.add(upperArm);

    // Articulación del codo
    const elbowJoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 32, 32),
        Materials.steelPolished
    );
    elbowJoint.position.set(0, 12, 0);
    elbowJoint.castShadow = true;
    group.add(elbowJoint);

    // Pinza/efector final con detalles
    const gripperMaterial = new THREE.MeshStandardMaterial({
        color: 0x34495E,
        metalness: 0.7,
        roughness: 0.3
    });
    const gripper = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.5, 0.5),
        gripperMaterial
    );
    gripper.position.set(0, 12.5, 0);
    gripper.castShadow = true;
    group.add(gripper);

    // Dedos de la pinza
    const fingerMaterial = Materials.aluminum;
    const finger1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.6, 0.2),
        fingerMaterial
    );
    finger1.position.set(-0.3, 12.5, 0.4);
    finger1.castShadow = true;
    group.add(finger1);

    const finger2 = finger1.clone();
    finger2.position.set(0.3, 12.5, 0.4);
    group.add(finger2);

    // Cables simulados
    const cableMaterial = Materials.rubber.clone();
    cableMaterial.color = new THREE.Color(0x000000);
    for (let i = 0; i < 3; i++) {
        const cable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 6, 8),
            cableMaterial
        );
        cable.position.set(0.3 + i * 0.15, 5, 0.3);
        cable.rotation.z = Math.PI / 6;
        group.add(cable);
    }

    // Panel de control en la base
    const controlPanel = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.8, 0.2),
        Materials.plasticRough
    );
    controlPanel.position.set(2.5, 1, 0);
    controlPanel.rotation.y = -Math.PI / 4;
    group.add(controlPanel);

    // Pantalla del panel
    const panelScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.5, 0.05),
        Materials.screen(0x00AAFF, 0x00AAFF)
    );
    panelScreen.position.set(2.6, 1.2, 0);
    panelScreen.rotation.y = -Math.PI / 4;
    group.add(panelScreen);

    // LED de estado
    const statusLED = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0x00FF00,
            emissive: 0x00FF00,
            emissiveIntensity: 1.2
        })
    );
    statusLED.position.set(2.6, 0.7, 0);
    group.add(statusLED);

    return group;
}

function createConveyorBelt(length) {
    const group = new THREE.Group();

    // Estructura con metal pintado
    const frameMaterial = new THREE.MeshStandardMaterial({
        color: 0x7F8C8D,
        metalness: 0.65,
        roughness: 0.4,
        envMapIntensity: 0.8
    });
    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(length, 1, 4),
        frameMaterial
    );
    frame.position.y = 2;
    frame.castShadow = true;
    frame.receiveShadow = true;
    group.add(frame);

    // Banda de goma/caucho texturizada
    const beltMaterial = Materials.rubber.clone();
    beltMaterial.color = new THREE.Color(0x1a1a1a);
    beltMaterial.roughness = 0.95;
    const belt = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.2, 3),
        beltMaterial
    );
    belt.position.y = 2.6;
    belt.receiveShadow = true;
    group.add(belt);

    // Bordes de la banda
    const edgeMaterial = Materials.rubber.clone();
    edgeMaterial.color = new THREE.Color(0x333333);
    const edge1 = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.25, 0.2),
        edgeMaterial
    );
    edge1.position.set(0, 2.6, 1.6);
    group.add(edge1);

    const edge2 = edge1.clone();
    edge2.position.set(0, 2.6, -1.6);
    group.add(edge2);

    // Rodillos metálicos
    const rollerMaterial = Materials.aluminum.clone();
    for (let i = -length/2; i <= length/2; i += 5) {
        const roller = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.3, 4, 16),
            rollerMaterial
        );
        roller.position.set(i, 1, 0);
        roller.rotation.z = Math.PI / 2;
        roller.castShadow = true;
        group.add(roller);
    }

    // Patas de soporte con estructura metálica
    const legMaterial = new THREE.MeshStandardMaterial({
        color: 0x5F6A6A,
        metalness: 0.7,
        roughness: 0.4
    });
    const leg1 = new THREE.Mesh(
        new THREE.BoxGeometry(1, 4, 1),
        legMaterial
    );
    leg1.position.set(-length/2 + 2, 1, 1.5);
    leg1.castShadow = true;
    leg1.receiveShadow = true;
    group.add(leg1);

    const leg2 = new THREE.Mesh(
        new THREE.BoxGeometry(1, 4, 1),
        legMaterial
    );
    leg2.position.set(-length/2 + 2, 1, -1.5);
    leg2.castShadow = true;
    leg2.receiveShadow = true;
    group.add(leg2);

    const leg3 = leg1.clone();
    leg3.position.set(length/2 - 2, 1, 1.5);
    group.add(leg3);

    const leg4 = leg2.clone();
    leg4.position.set(length/2 - 2, 1, -1.5);
    group.add(leg4);

    // Motor al final de la banda
    const motorMaterial = new THREE.MeshStandardMaterial({
        color: 0x34495E,
        metalness: 0.7,
        roughness: 0.4
    });
    const motor = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.5, 1.5),
        motorMaterial
    );
    motor.position.set(length/2 - 1, 1.5, 0);
    motor.castShadow = true;
    group.add(motor);

    // Panel de control
    const controlBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.8, 0.3),
        Materials.plasticRough
    );
    controlBox.position.set(length/2 - 3, 3.5, 2.5);
    controlBox.castShadow = true;
    group.add(controlBox);

    // Botones de control
    const startButton = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16),
        new THREE.MeshStandardMaterial({
            color: 0x00FF00,
            emissive: 0x00FF00,
            emissiveIntensity: 0.4
        })
    );
    startButton.position.set(length/2 - 3, 3.7, 2.7);
    startButton.rotation.x = Math.PI / 2;
    group.add(startButton);

    const stopButton = startButton.clone();
    stopButton.material = new THREE.MeshStandardMaterial({
        color: 0xFF0000,
        emissive: 0xFF0000,
        emissiveIntensity: 0.4
    });
    stopButton.position.set(length/2 - 3, 3.3, 2.7);
    group.add(stopButton);

    // Sensores
    const sensorMaterial = Materials.plasticGlossy.clone();
    sensorMaterial.color = new THREE.Color(0x2C3E50);
    const sensor = new THREE.Mesh(
        new THREE.BoxGeometry(0.2, 0.3, 0.2),
        sensorMaterial
    );
    sensor.position.set(-length/2 + 5, 3, 1.8);
    group.add(sensor);

    // LED del sensor
    const sensorLED = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xFF0000,
            emissive: 0xFF0000,
            emissiveIntensity: 0.8
        })
    );
    sensorLED.position.set(-length/2 + 5, 3.2, 2);
    group.add(sensorLED);

    return group;
}

function createQualityStation() {
    const group = new THREE.Group();

    // Mesa
    const table = new THREE.Mesh(
        new THREE.BoxGeometry(6, 0.5, 4),
        new THREE.MeshStandardMaterial({ color: 0xECF0F1 })
    );
    table.position.y = 4;
    table.castShadow = true;
    group.add(table);

    // Patas
    const legGeometry = new THREE.BoxGeometry(0.5, 8, 0.5);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x95A5A6, metalness: 0.5 });

    const positions = [[-2.5, -1.5], [-2.5, 1.5], [2.5, -1.5], [2.5, 1.5]];
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], 2, pos[1]);
        leg.castShadow = true;
        group.add(leg);
    });

    // Equipo de medición (CMM simulado)
    const cmm = new THREE.Mesh(
        new THREE.BoxGeometry(2, 3, 2),
        new THREE.MeshStandardMaterial({ color: 0x3498DB, metalness: 0.6 })
    );
    cmm.position.set(0, 5.5, 0);
    cmm.castShadow = true;
    group.add(cmm);

    // Brazo de medición
    const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 2, 16),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.8 })
    );
    arm.position.set(0, 7.5, 0);
    group.add(arm);

    // Pantalla
    const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1, 0.1),
        new THREE.MeshStandardMaterial({
            color: 0x00AAFF,
            emissive: 0x00AAFF,
            emissiveIntensity: 0.3
        })
    );
    screen.position.set(-2, 5, 0);
    screen.rotation.y = Math.PI / 4;
    group.add(screen);

    return group;
}

function createForklift() {
    const group = new THREE.Group();

    // Chasis
    const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(4, 2, 3),
        new THREE.MeshStandardMaterial({ color: 0xF39C12 })
    );
    chassis.position.y = 2;
    chassis.castShadow = true;
    group.add(chassis);

    // Cabina
    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(2, 3, 2.5),
        new THREE.MeshStandardMaterial({ color: 0xF39C12 })
    );
    cabin.position.set(-1, 4, 0);
    cabin.castShadow = true;
    group.add(cabin);

    // Mástil
    const mast = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 8, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x7F8C8D, metalness: 0.7 })
    );
    mast.position.set(1.5, 5, -1);
    mast.castShadow = true;
    group.add(mast);

    const mast2 = mast.clone();
    mast2.position.set(1.5, 5, 1);
    group.add(mast2);

    // Horquillas
    const fork1 = new THREE.Mesh(
        new THREE.BoxGeometry(3, 0.2, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x34495E, metalness: 0.8 })
    );
    fork1.position.set(3, 3, -0.5);
    fork1.castShadow = true;
    group.add(fork1);

    const fork2 = fork1.clone();
    fork2.position.set(3, 3, 0.5);
    group.add(fork2);

    // Ruedas
    const wheelGeometry = new THREE.CylinderGeometry(0.7, 0.7, 0.5, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x2C3E50 });

    const wheelPositions = [[1, -1], [1, 1], [-1.5, -1], [-1.5, 1]];
    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.position.set(pos[0], 0.7, pos[1]);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        group.add(wheel);
    });

    // Luz de advertencia
    const warningLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xFF0000,
            emissive: 0xFF0000,
            emissiveIntensity: 0.8
        })
    );
    warningLight.position.set(-1, 6, 0);
    group.add(warningLight);

    return group;
}

function createPress() {
    const group = new THREE.Group();

    // Base
    const base = new THREE.Mesh(
        new THREE.BoxGeometry(6, 2, 6),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.7 })
    );
    base.position.y = 1;
    base.castShadow = true;
    group.add(base);

    // Columnas
    const columnGeometry = new THREE.BoxGeometry(1, 12, 1);
    const columnMaterial = new THREE.MeshStandardMaterial({ color: 0x34495E, metalness: 0.6 });

    const col1 = new THREE.Mesh(columnGeometry, columnMaterial);
    col1.position.set(-2, 7, -2);
    col1.castShadow = true;
    group.add(col1);

    const col2 = col1.clone();
    col2.position.set(-2, 7, 2);
    group.add(col2);

    const col3 = col1.clone();
    col3.position.set(2, 7, -2);
    group.add(col3);

    const col4 = col1.clone();
    col4.position.set(2, 7, 2);
    group.add(col4);

    // Viga superior
    const topBeam = new THREE.Mesh(
        new THREE.BoxGeometry(6, 1.5, 6),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.7 })
    );
    topBeam.position.y = 13;
    topBeam.castShadow = true;
    group.add(topBeam);

    // Cilindro hidráulico
    const cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 4, 16),
        new THREE.MeshStandardMaterial({ color: 0xE74C3C, metalness: 0.8 })
    );
    cylinder.position.y = 10;
    cylinder.castShadow = true;
    group.add(cylinder);

    // Plato de prensado
    const plate = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.8, 4),
        new THREE.MeshStandardMaterial({ color: 0x7F8C8D, metalness: 0.9 })
    );
    plate.position.y = 7;
    plate.castShadow = true;
    group.add(plate);

    // Panel de control
    const controlPanel = new THREE.Mesh(
        new THREE.BoxGeometry(1, 2, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50 })
    );
    controlPanel.position.set(-3.5, 4, 0);
    group.add(controlPanel);

    // Botones
    const redButton = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16),
        new THREE.MeshStandardMaterial({
            color: 0xFF0000,
            emissive: 0xFF0000,
            emissiveIntensity: 0.5
        })
    );
    redButton.position.set(-3.6, 5, 0);
    redButton.rotation.z = Math.PI / 2;
    group.add(redButton);

    const greenButton = redButton.clone();
    greenButton.material = new THREE.MeshStandardMaterial({
        color: 0x00FF00,
        emissive: 0x00FF00,
        emissiveIntensity: 0.5
    });
    greenButton.position.set(-3.6, 4, 0);
    group.add(greenButton);

    return group;
}

function createCompressor() {
    const group = new THREE.Group();

    // Tanque principal
    const tank = new THREE.Mesh(
        new THREE.CylinderGeometry(2, 2, 6, 16),
        new THREE.MeshStandardMaterial({ color: 0x3498DB, metalness: 0.7, roughness: 0.3 })
    );
    tank.position.set(0, 3, 0);
    tank.rotation.z = Math.PI / 2;
    tank.castShadow = true;
    group.add(tank);

    // Motor
    const motor = new THREE.Mesh(
        new THREE.BoxGeometry(2, 2, 2),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.6 })
    );
    motor.position.set(-3, 3, 0);
    motor.castShadow = true;
    group.add(motor);

    // Tubería de salida
    const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 3, 16),
        new THREE.MeshStandardMaterial({ color: 0x95A5A6, metalness: 0.8 })
    );
    pipe.position.set(2, 5, 0);
    group.add(pipe);

    // Manómetro
    const gauge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xECF0F1 })
    );
    gauge.position.set(0, 5, 2.2);
    gauge.rotation.x = Math.PI / 2;
    group.add(gauge);

    // Aguja del manómetro
    const needle = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.4, 0.01),
        new THREE.MeshStandardMaterial({ color: 0xFF0000 })
    );
    needle.position.set(0, 5, 2.3);
    needle.rotation.x = Math.PI / 2;
    group.add(needle);

    // Base
    const base = new THREE.Mesh(
        new THREE.BoxGeometry(8, 0.5, 3),
        new THREE.MeshStandardMaterial({ color: 0x34495E })
    );
    base.position.y = 0.25;
    base.castShadow = true;
    group.add(base);

    return group;
}

function createWarehouseRack() {
    const group = new THREE.Group();

    // Estructura
    const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xE67E22, metalness: 0.6 });

    // Postes verticales
    for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 2; j++) {
            const post = new THREE.Mesh(
                new THREE.BoxGeometry(0.3, 15, 0.3),
                frameMaterial
            );
            post.position.set(i * 5 - 2.5, 7.5, j * 3 - 1.5);
            post.castShadow = true;
            group.add(post);
        }
    }

    // Niveles (5 niveles)
    for (let level = 0; level < 5; level++) {
        const shelfY = level * 3 + 1.5;

        // Vigas horizontales
        const beam1 = new THREE.Mesh(
            new THREE.BoxGeometry(5, 0.2, 0.3),
            frameMaterial
        );
        beam1.position.set(0, shelfY, -1.5);
        group.add(beam1);

        const beam2 = beam1.clone();
        beam2.position.set(0, shelfY, 1.5);
        group.add(beam2);

        // Plataforma
        const platform = new THREE.Mesh(
            new THREE.BoxGeometry(5, 0.1, 3),
            new THREE.MeshStandardMaterial({ color: 0xD35400, roughness: 0.8 })
        );
        platform.position.set(0, shelfY, 0);
        platform.castShadow = true;
        platform.receiveShadow = true;
        group.add(platform);

        // Cajas en los niveles (aleatorio)
        if (Math.random() > 0.3) {
            const box = new THREE.Mesh(
                new THREE.BoxGeometry(1.5, 1, 1.2),
                new THREE.MeshStandardMaterial({ color: 0x8B4513 })
            );
            box.position.set(
                (Math.random() - 0.5) * 3,
                shelfY + 0.5,
                (Math.random() - 0.5) * 2
            );
            box.castShadow = true;
            group.add(box);
        }
    }

    return group;
}

// Objetos auxiliares

function createDesk() {
    const group = new THREE.Group();

    const top = new THREE.Mesh(
        new THREE.BoxGeometry(8, 0.3, 3),
        new THREE.MeshStandardMaterial({ color: 0x8B4513 })
    );
    top.position.y = 4;
    top.castShadow = true;
    group.add(top);

    const legGeometry = new THREE.BoxGeometry(0.3, 8, 0.3);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x654321 });

    const positions = [[-3.5, -1.3], [-3.5, 1.3], [3.5, -1.3], [3.5, 1.3]];
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], 2, pos[1]);
        leg.castShadow = true;
        group.add(leg);
    });

    return group;
}

function createChair() {
    const group = new THREE.Group();

    // Asiento
    const seat = new THREE.Mesh(
        new THREE.BoxGeometry(2, 0.3, 2),
        new THREE.MeshStandardMaterial({ color: 0x34495E })
    );
    seat.position.y = 2;
    seat.castShadow = true;
    group.add(seat);

    // Respaldo
    const back = new THREE.Mesh(
        new THREE.BoxGeometry(2, 2, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x34495E })
    );
    back.position.set(0, 3, -0.85);
    back.castShadow = true;
    group.add(back);

    // Patas
    const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 2, 8);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x7F8C8D, metalness: 0.7 });

    const legPositions = [[-0.7, -0.7], [-0.7, 0.7], [0.7, -0.7], [0.7, 0.7]];
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], 1, pos[1]);
        leg.castShadow = true;
        group.add(leg);
    });

    return group;
}

function createPlant() {
    const group = new THREE.Group();

    // Maceta
    const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 0.7, 1.5, 16),
        new THREE.MeshStandardMaterial({ color: 0x8B4513 })
    );
    pot.position.y = 0.75;
    pot.castShadow = true;
    group.add(pot);

    // Planta (simplificada)
    for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(
            new THREE.SphereGeometry(0.5, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0x27AE60 })
        );
        leaf.position.set(
            (Math.random() - 0.5) * 1.5,
            1.5 + Math.random() * 1.5,
            (Math.random() - 0.5) * 1.5
        );
        leaf.castShadow = true;
        group.add(leaf);
    }

    return group;
}

function createInfoBoard() {
    const board = new THREE.Mesh(
        new THREE.BoxGeometry(8, 5, 0.2),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50 })
    );
    board.castShadow = true;

    return board;
}

function createWorkTable() {
    const group = new THREE.Group();

    const top = new THREE.Mesh(
        new THREE.BoxGeometry(4, 0.2, 2.5),
        new THREE.MeshStandardMaterial({ color: 0x95A5A6 })
    );
    top.position.y = 4;
    top.castShadow = true;
    group.add(top);

    const legGeometry = new THREE.CylinderGeometry(0.2, 0.2, 8, 8);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x7F8C8D, metalness: 0.6 });

    const positions = [[-1.8, -1], [-1.8, 1], [1.8, -1], [1.8, 1]];
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], 2, pos[1]);
        leg.castShadow = true;
        group.add(leg);
    });

    return group;
}

function createWeldingStation() {
    const group = new THREE.Group();

    // Mesa
    const table = createWorkTable();
    group.add(table);

    // Equipo de soldadura
    const welder = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 2, 1),
        new THREE.MeshStandardMaterial({ color: 0xE74C3C })
    );
    welder.position.set(0, 5.5, 0);
    welder.castShadow = true;
    group.add(welder);

    // Pantalla protectora
    const shield = new THREE.Mesh(
        new THREE.BoxGeometry(2, 3, 0.1),
        new THREE.MeshStandardMaterial({
            color: 0x2C3E50,
            transparent: true,
            opacity: 0.5
        })
    );
    shield.position.set(0, 5.5, -1.5);
    group.add(shield);

    return group;
}

function createMeasuringTable() {
    const group = new THREE.Group();

    const table = createWorkTable();
    group.add(table);

    // Instrumentos de medición
    const caliper = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.1, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xBDC3C7, metalness: 0.9 })
    );
    caliper.position.set(-1, 4.2, 0);
    group.add(caliper);

    const micrometer = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.1, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x34495E, metalness: 0.8 })
    );
    micrometer.position.set(0, 4.2, 0.5);
    micrometer.rotation.x = Math.PI / 2;
    group.add(micrometer);

    return group;
}

function createMicroscope() {
    const group = new THREE.Group();

    // Base
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1, 0.3, 16),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.7 })
    );
    base.position.y = 0.15;
    group.add(base);

    // Brazo
    const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 2, 16),
        new THREE.MeshStandardMaterial({ color: 0x34495E, metalness: 0.6 })
    );
    arm.position.set(0, 1.3, 0);
    group.add(arm);

    // Cabeza
    const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.3, 1, 16),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.7 })
    );
    head.position.set(0, 2.8, 0);
    group.add(head);

    // Ocular
    const eyepiece = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.5, 16),
        new THREE.MeshStandardMaterial({ color: 0x000000 })
    );
    eyepiece.position.set(0, 3.4, 0);
    eyepiece.rotation.x = Math.PI / 4;
    group.add(eyepiece);

    return group;
}

function createComputer() {
    const group = new THREE.Group();

    // Monitor
    const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x2C3E50 })
    );
    monitor.position.y = 0.5;
    group.add(monitor);

    // Pantalla
    const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 0.8, 0.05),
        new THREE.MeshStandardMaterial({
            color: 0x3498DB,
            emissive: 0x3498DB,
            emissiveIntensity: 0.2
        })
    );
    screen.position.set(0, 0.5, 0.08);
    group.add(screen);

    // Base
    const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16),
        new THREE.MeshStandardMaterial({ color: 0x34495E })
    );
    base.position.y = -0.05;
    group.add(base);

    return group;
}

function createToolCart() {
    const group = new THREE.Group();

    // Carro
    const cart = new THREE.Mesh(
        new THREE.BoxGeometry(2, 3, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xE74C3C })
    );
    cart.position.y = 2;
    cart.castShadow = true;
    group.add(cart);

    // Cajones
    for (let i = 0; i < 3; i++) {
        const drawer = new THREE.Mesh(
            new THREE.BoxGeometry(1.8, 0.8, 0.1),
            new THREE.MeshStandardMaterial({ color: 0xC0392B })
        );
        drawer.position.set(0, 0.7 + i * 1, 0.8);
        group.add(drawer);
    }

    // Ruedas
    const wheelGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x2C3E50 });

    const wheelPositions = [[-0.8, -0.6], [-0.8, 0.6], [0.8, -0.6], [0.8, 0.6]];
    wheelPositions.forEach(pos => {
        const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
        wheel.position.set(pos[0], 0.2, pos[1]);
        wheel.rotation.z = Math.PI / 2;
        group.add(wheel);
    });

    return group;
}

function createPallet() {
    const group = new THREE.Group();

    // Base del pallet
    const base = new THREE.Mesh(
        new THREE.BoxGeometry(3, 0.3, 2.5),
        new THREE.MeshStandardMaterial({ color: 0x8B4513 })
    );
    base.position.y = 0.15;
    base.castShadow = true;
    group.add(base);

    // Tablas
    for (let i = 0; i < 5; i++) {
        const board = new THREE.Mesh(
            new THREE.BoxGeometry(3, 0.1, 0.4),
            new THREE.MeshStandardMaterial({ color: 0x654321 })
        );
        board.position.set(0, 0.35, -1 + i * 0.5);
        group.add(board);
    }

    // Cajas apiladas
    for (let i = 0; i < 3; i++) {
        const box = new THREE.Mesh(
            new THREE.BoxGeometry(1.2, 1.2, 1.2),
            new THREE.MeshStandardMaterial({ color: 0xA0522D })
        );
        box.position.set(
            (Math.random() - 0.5) * 1.5,
            0.9 + i * 1.2,
            (Math.random() - 0.5) * 1.2
        );
        box.castShadow = true;
        group.add(box);
    }

    return group;
}

function createLoadingDock() {
    const group = new THREE.Group();

    // Plataforma
    const platform = new THREE.Mesh(
        new THREE.BoxGeometry(10, 1, 8),
        new THREE.MeshStandardMaterial({ color: 0x7F8C8D })
    );
    platform.position.y = 2.5;
    platform.castShadow = true;
    group.add(platform);

    // Rampa
    const ramp = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.5, 5),
        new THREE.MeshStandardMaterial({ color: 0x95A5A6 })
    );
    ramp.position.set(0, 1, 6);
    ramp.rotation.x = -Math.PI / 12;
    ramp.castShadow = true;
    group.add(ramp);

    return group;
}

function createWorkbench() {
    const group = new THREE.Group();

    // Mesa robusta
    const top = new THREE.Mesh(
        new THREE.BoxGeometry(8, 0.5, 3),
        new THREE.MeshStandardMaterial({ color: 0x34495E })
    );
    top.position.y = 4;
    top.castShadow = true;
    group.add(top);

    // Patas reforzadas
    const legGeometry = new THREE.BoxGeometry(0.5, 8, 0.5);
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x2C3E50, metalness: 0.6 });

    const positions = [[-3.5, -1.2], [-3.5, 1.2], [3.5, -1.2], [3.5, 1.2]];
    positions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, legMaterial);
        leg.position.set(pos[0], 2, pos[1]);
        leg.castShadow = true;
        group.add(leg);
    });

    // Tornillo de banco
    const vise = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.8, 1.5),
        new THREE.MeshStandardMaterial({ color: 0x7F8C8D, metalness: 0.8 })
    );
    vise.position.set(-3, 4.5, 0);
    vise.castShadow = true;
    group.add(vise);

    return group;
}

function createToolCabinet() {
    const group = new THREE.Group();

    // Gabinete
    const cabinet = new THREE.Mesh(
        new THREE.BoxGeometry(2, 6, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xE74C3C })
    );
    cabinet.position.y = 3;
    cabinet.castShadow = true;
    group.add(cabinet);

    // Puertas
    const door1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 5.8, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xC0392B })
    );
    door1.position.set(-0.5, 3, 0.8);
    group.add(door1);

    const door2 = door1.clone();
    door2.position.set(0.5, 3, 0.8);
    group.add(door2);

    // Manijas
    const handle1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8),
        new THREE.MeshStandardMaterial({ color: 0xBDC3C7, metalness: 0.9 })
    );
    handle1.position.set(-0.5, 3, 0.9);
    handle1.rotation.z = Math.PI / 2;
    group.add(handle1);

    const handle2 = handle1.clone();
    handle2.position.set(0.5, 3, 0.9);
    group.add(handle2);

    return group;
}

function createTestEquipment() {
    const group = new THREE.Group();

    // Carcasa del equipo
    const casing = new THREE.Mesh(
        new THREE.BoxGeometry(3, 4, 2),
        new THREE.MeshStandardMaterial({ color: 0x3498DB })
    );
    casing.position.y = 2;
    casing.castShadow = true;
    group.add(casing);

    // Pantalla digital
    const display = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.5, 0.1),
        new THREE.MeshStandardMaterial({
            color: 0x00FF00,
            emissive: 0x00FF00,
            emissiveIntensity: 0.4
        })
    );
    display.position.set(0, 3, 1.05);
    group.add(display);

    // Controles
    for (let i = 0; i < 4; i++) {
        const knob = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16),
            new THREE.MeshStandardMaterial({ color: 0x2C3E50 })
        );
        knob.position.set(-1 + i * 0.7, 1.5, 1.05);
        knob.rotation.x = Math.PI / 2;
        group.add(knob);
    }

    return group;
}

function createCubicle() {
    const group = new THREE.Group();

    // Escritorio
    const desk = createDesk();
    desk.scale.set(0.7, 0.7, 0.7);
    group.add(desk);

    // Silla
    const chair = createChair();
    chair.position.set(0, 0, 1);
    chair.scale.set(0.8, 0.8, 0.8);
    group.add(chair);

    // Computadora
    const computer = createComputer();
    computer.position.set(-1.5, 2.8, 0);
    group.add(computer);

    // Divisores
    const dividerMaterial = new THREE.MeshStandardMaterial({
        color: 0x95A5A6,
        transparent: true,
        opacity: 0.7
    });

    const divider1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 5, 5),
        dividerMaterial
    );
    divider1.position.set(-3, 2.5, 0);
    group.add(divider1);

    const divider2 = new THREE.Mesh(
        new THREE.BoxGeometry(6, 5, 0.1),
        dividerMaterial
    );
    divider2.position.set(0, 2.5, -2.5);
    group.add(divider2);

    return group;
}

function createConferenceRoom() {
    const group = new THREE.Group();

    // Mesa de conferencias
    const table = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.3, 4),
        new THREE.MeshStandardMaterial({ color: 0x8B4513 })
    );
    table.position.y = 4;
    table.castShadow = true;
    group.add(table);

    // Pata central
    const centralLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1.5, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x654321 })
    );
    centralLeg.position.y = 2;
    centralLeg.castShadow = true;
    group.add(centralLeg);

    // Sillas alrededor
    const chairPositions = [
        [-4, 0, -2.5], [-4, 0, 2.5],
        [-2, 0, -2.5], [-2, 0, 2.5],
        [0, 0, -2.5], [0, 0, 2.5],
        [2, 0, -2.5], [2, 0, 2.5],
        [4, 0, -2.5], [4, 0, 2.5]
    ];

    chairPositions.forEach(pos => {
        const chair = createChair();
        chair.position.set(pos[0], pos[1], pos[2]);
        if (pos[2] > 0) {
            chair.rotation.y = Math.PI;
        }
        group.add(chair);
    });

    return group;
}

function createPrinter() {
    const group = new THREE.Group();

    // Cuerpo
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.5, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xECF0F1 })
    );
    body.position.y = 0.75;
    body.castShadow = true;
    group.add(body);

    // Bandeja de papel
    const tray = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.1, 1.3),
        new THREE.MeshStandardMaterial({ color: 0xBDC3C7 })
    );
    tray.position.set(0, 0.2, 0);
    group.add(tray);

    // Pantalla
    const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.6, 0.05),
        new THREE.MeshStandardMaterial({
            color: 0x3498DB,
            emissive: 0x3498DB,
            emissiveIntensity: 0.3
        })
    );
    screen.position.set(0, 1.2, 0.8);
    screen.rotation.x = -Math.PI / 6;
    group.add(screen);

    return group;
}

function createSignage() {
    const signMaterial = new THREE.MeshStandardMaterial({ color: 0xF39C12 });
    const textMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

    const signs = [
        { text: 'PRODUCCIÓN', pos: [-80, 8, -60], area: 'production' },
        { text: 'ENSAMBLAJE', pos: [80, 8, -60], area: 'assembly' },
        { text: 'CALIDAD', pos: [80, 8, 100], area: 'quality' },
        { text: 'ALMACÉN', pos: [-80, 8, 100], area: 'warehouse' },
        { text: 'MANTENIMIENTO', pos: [0, 8, 130], area: 'maintenance' },
        { text: 'OFICINAS', pos: [0, 8, -130], area: 'offices' },
        { text: 'SALIDA DE EMERGENCIA', pos: [-190, 8, 0], area: 'emergency' },
        { text: 'SALIDA DE EMERGENCIA', pos: [190, 8, 0], area: 'emergency' }
    ];

    signs.forEach(sign => {
        const signBoard = new THREE.Mesh(
            new THREE.BoxGeometry(6, 2, 0.2),
            signMaterial
        );
        signBoard.position.set(sign.pos[0], sign.pos[1], sign.pos[2]);

        if (sign.pos[0] === -190) signBoard.rotation.y = Math.PI / 2;
        if (sign.pos[0] === 190) signBoard.rotation.y = -Math.PI / 2;

        signBoard.castShadow = true;
        scene.add(signBoard);
    });

    // Señales de seguridad
    const safetySignPositions = [
        [-100, 5, -100], [100, 5, -100], [100, 5, 100], [-100, 5, 100],
        [0, 5, -180], [0, 5, 180], [-180, 5, 0], [180, 5, 0]
    ];

    safetySignPositions.forEach(pos => {
        const sign = new THREE.Mesh(
            new THREE.CylinderGeometry(1, 1, 0.2, 16),
            new THREE.MeshStandardMaterial({
                color: 0xFF0000,
                emissive: 0xFF0000,
                emissiveIntensity: 0.3
            })
        );
        sign.position.set(pos[0], pos[1], pos[2]);
        sign.rotation.x = Math.PI / 2;
        scene.add(sign);
    });
}

// Sistema de objetos interactivos
function addInteractiveObject(mesh, type, position) {
    interactiveObjects.push({
        mesh: mesh,
        type: type,
        position: position.clone()
    });
}

// Función para aplicar efecto de resaltado
function highlightObject(obj, highlight) {
    if (!obj || !obj.mesh) return;

    obj.mesh.traverse((child) => {
        if (child.isMesh) {
            if (highlight) {
                // Guardar el material original si no existe
                if (!child.userData.originalEmissive) {
                    child.userData.originalEmissive = child.material.emissive ? child.material.emissive.clone() : new THREE.Color(0x000000);
                    child.userData.originalEmissiveIntensity = child.material.emissiveIntensity || 0;
                    child.userData.originalColor = child.material.color ? child.material.color.clone() : new THREE.Color(0xffffff);
                }
                // Aplicar efecto de brillo más visible
                if (child.material.emissive) {
                    child.material.emissive.setHex(0x00FF00);
                    child.material.emissiveIntensity = 0.5;
                }
                // También modificar el color base para mayor visibilidad
                if (child.material.color) {
                    const currentColor = child.material.color.clone();
                    currentColor.r = Math.min(1.0, currentColor.r + 0.2);
                    currentColor.g = Math.min(1.0, currentColor.g + 0.3);
                    child.material.color.copy(currentColor);
                }
            } else {
                // Restaurar material original
                if (child.userData.originalEmissive) {
                    if (child.material.emissive) {
                        child.material.emissive.copy(child.userData.originalEmissive);
                        child.material.emissiveIntensity = child.userData.originalEmissiveIntensity;
                    }
                    if (child.userData.originalColor && child.material.color) {
                        child.material.color.copy(child.userData.originalColor);
                    }
                }
            }
        }
    });
}

function checkInteraction() {
    const playerPos = controls.getObject().position;
    let closest = null;
    let minDistance = Infinity;

    interactiveObjects.forEach(obj => {
        const distance = playerPos.distanceTo(obj.position);
        // Aumentado de 10 a 20 unidades para mejor detección
        if (distance < 20 && distance < minDistance) {
            minDistance = distance;
            closest = obj;
        }
    });

    if (closest && closest !== nearestObject) {
        // Remover highlight del objeto anterior
        if (nearestObject) {
            highlightObject(nearestObject, false);
        }
        nearestObject = closest;
        // Aplicar highlight al nuevo objeto
        highlightObject(nearestObject, true);

        // Actualizar prompt con información de distancia
        const promptElement = document.getElementById('interaction-prompt');
        promptElement.style.display = 'block';
        const equipmentName = equipmentInfo[nearestObject.type] ? equipmentInfo[nearestObject.type].title : 'Objeto';
        promptElement.innerHTML = `
            <p>🎯 ${equipmentName}</p>
            <p>Distancia: ${minDistance.toFixed(1)}m</p>
            <p>Presiona <strong style="color: #00FF00; font-size: 1.3em;">E</strong> para ver información</p>
        `;

        console.log(`Objeto interactivo detectado: ${nearestObject.type} a ${minDistance.toFixed(1)}m`);
    } else if (!closest && nearestObject) {
        // Remover highlight
        highlightObject(nearestObject, false);
        nearestObject = null;
        document.getElementById('interaction-prompt').style.display = 'none';
    }
}

function interact() {
    console.log('Tecla E presionada');
    console.log('Objeto más cercano:', nearestObject);

    if (nearestObject) {
        console.log('Tipo de objeto:', nearestObject.type);
        console.log('Info disponible:', equipmentInfo[nearestObject.type] ? 'Sí' : 'No');

        if (equipmentInfo[nearestObject.type]) {
            showDetailPanel(nearestObject.type);
            console.log('Panel de detalles mostrado para:', nearestObject.type);
        } else {
            console.warn('No hay información disponible para:', nearestObject.type);
        }
    } else {
        console.log('No hay objetos interactivos cerca. Acércate más a un equipo (CNC, robot, montacargas, etc.)');
    }
}

function showDetailPanel(type) {
    const info = equipmentInfo[type];
    document.getElementById('detail-title').textContent = info.title;
    document.getElementById('detail-content').innerHTML = info.content;
    document.getElementById('detail-panel').style.display = 'block';
    // Desbloquear pointer para poder usar el mouse en el panel
    controls.unlock();
}

function closeDetailPanel() {
    document.getElementById('detail-panel').style.display = 'none';
    // Volver a bloquear el pointer después de cerrar
    setTimeout(() => {
        if (document.getElementById('hud').style.display !== 'none') {
            controls.lock();
        }
    }, 100);
}

// Sistema de área actual
function updateCurrentArea() {
    const playerPos = controls.getObject().position;
    let closestArea = 'reception';
    let minDistance = Infinity;

    Object.keys(areaPositions).forEach(area => {
        const areaPos = areaPositions[area];
        const distance = Math.sqrt(
            Math.pow(playerPos.x - areaPos.x, 2) +
            Math.pow(playerPos.z - areaPos.z, 2)
        );

        if (distance < minDistance) {
            minDistance = distance;
            closestArea = area;
        }
    });

    if (closestArea !== currentArea) {
        currentArea = closestArea;
        document.getElementById('current-area').textContent = areaNames[closestArea];
    }
}

// Información detallada de cada área
const areaDetailedInfo = {
    reception: {
        title: 'Área de Recepción',
        content: `
            <p><strong>Descripción:</strong> Punto de entrada principal de la planta industrial.</p>
            <ul>
                <li><strong>Función:</strong> Registro de visitantes, orientación inicial</li>
                <li><strong>Equipamiento:</strong> Escritorio de recepción, sillas de espera</li>
                <li><strong>Seguridad:</strong> Área de bajo riesgo, EPP no requerido</li>
                <li><strong>Flujo:</strong> Entrada → Registro → Inducción → Acceso a áreas</li>
            </ul>
        `
    },
    production: {
        title: 'Área de Producción',
        content: `
            <p><strong>Descripción:</strong> Zona de manufactura y mecanizado de precisión.</p>
            <ul>
                <li><strong>Máquinas:</strong> 3 Centros CNC, 2 Prensas hidráulicas, Bandas transportadoras</li>
                <li><strong>Capacidad:</strong> 500 piezas/día</li>
                <li><strong>Seguridad:</strong> <span style="color: #E74C3C;">EPP OBLIGATORIO</span> - Lentes, casco, tapones auditivos</li>
                <li><strong>Interactivo:</strong> Presiona E cerca de las máquinas para más información</li>
                <li><strong>Proceso:</strong> Materia prima → Mecanizado → Inspección → Transporte</li>
            </ul>
        `
    },
    assembly: {
        title: 'Área de Ensamblaje',
        content: `
            <p><strong>Descripción:</strong> Zona de ensamblaje automatizado y manual.</p>
            <ul>
                <li><strong>Equipos:</strong> 3 Robots industriales 6 ejes, 8 Estaciones de trabajo</li>
                <li><strong>Método:</strong> Línea de ensamblaje flexible + Estaciones manuales</li>
                <li><strong>Seguridad:</strong> <span style="color: #F39C12;">Precaución</span> - Robots en movimiento</li>
                <li><strong>Interactivo:</strong> Presiona E en robots para ver especificaciones</li>
                <li><strong>Producción:</strong> 60 ciclos/minuto (automatizado)</li>
            </ul>
        `
    },
    quality: {
        title: 'Control de Calidad',
        content: `
            <p><strong>Descripción:</strong> Inspección y verificación de productos.</p>
            <ul>
                <li><strong>Equipos:</strong> CMM, Microscopios, Calibradores digitales</li>
                <li><strong>Normas:</strong> ISO 9001:2015, Six Sigma</li>
                <li><strong>Precisión:</strong> Hasta 0.001mm</li>
                <li><strong>Interactivo:</strong> Presiona E en estaciones para detalles técnicos</li>
                <li><strong>Trazabilidad:</strong> Sistema digital integrado</li>
            </ul>
        `
    },
    warehouse: {
        title: 'Almacén',
        content: `
            <p><strong>Descripción:</strong> Gestión de inventario y logística.</p>
            <ul>
                <li><strong>Capacidad:</strong> 1000 m³, 15 estanterías industriales</li>
                <li><strong>Equipos:</strong> 2 Montacargas (2500 kg c/u)</li>
                <li><strong>Sistema:</strong> FIFO, Clasificación ABC</li>
                <li><strong>Interactivo:</strong> Presiona E en montacargas y estanterías</li>
                <li><strong>Seguridad:</strong> <span style="color: #E74C3C;">Zona de maniobras</span></li>
            </ul>
        `
    },
    maintenance: {
        title: 'Mantenimiento',
        content: `
            <p><strong>Descripción:</strong> Taller de mantenimiento preventivo y correctivo.</p>
            <ul>
                <li><strong>Equipamiento:</strong> Banco de trabajo, herramientas especializadas</li>
                <li><strong>Tipo:</strong> Preventivo programado + Correctivo</li>
                <li><strong>Frecuencia:</strong> Semanal (preventivo), Según requerimiento (correctivo)</li>
                <li><strong>Personal:</strong> 2 técnicos especializados</li>
            </ul>
        `
    },
    offices: {
        title: 'Oficinas Administrativas',
        content: `
            <p><strong>Descripción:</strong> Área de gestión y administración.</p>
            <ul>
                <li><strong>Espacios:</strong> 9 Cubículos, Sala de reuniones</li>
                <li><strong>Departamentos:</strong> Producción, Calidad, Logística, RR.HH.</li>
                <li><strong>Equipamiento:</strong> Computadoras, impresoras, teléfonos</li>
                <li><strong>Horario:</strong> Lunes a Viernes, 8:00-17:00</li>
            </ul>
        `
    }
};

// Mostrar información del área actual
function showAreaInfo() {
    const detailPanel = document.getElementById('detail-panel');

    // Toggle: si ya está visible, ocultarlo
    if (detailPanel.style.display === 'block') {
        closeDetailPanel();
        console.log('Panel de información cerrado');
    } else {
        // Si está oculto, mostrarlo
        const areaInfo = areaDetailedInfo[currentArea];
        if (areaInfo) {
            document.getElementById('detail-title').textContent = areaInfo.title;
            document.getElementById('detail-content').innerHTML = areaInfo.content;
            detailPanel.style.display = 'block';
            // Desbloquear pointer para poder usar el mouse
            controls.unlock();
            console.log('Mostrando información del área:', currentArea);
        }
    }
}

// Toggle del menú de navegación rápida
function toggleQuickMenu() {
    const menu = document.getElementById('quick-menu');

    if (menu.style.display === 'none' || menu.style.display === '') {
        // Mostrar menú
        menu.style.display = 'block';
        controls.unlock();
        console.log('Menú de áreas abierto');
    } else {
        // Ocultar menú
        menu.style.display = 'none';
        setTimeout(() => {
            if (document.getElementById('hud').style.display !== 'none') {
                controls.lock();
            }
        }, 100);
        console.log('Menú de áreas cerrado');
    }
}

// Toggle del minimapa
function toggleMinimap() {
    const minimap = document.getElementById('minimap');
    minimap.style.display = minimap.style.display === 'none' ? 'block' : 'none';
    console.log('Minimapa:', minimap.style.display === 'block' ? 'visible' : 'oculto');
}

// Minimapa
function drawMinimap() {
    const canvas = document.getElementById('map-canvas');
    const ctx = canvas.getContext('2d');
    const scale = 0.75;

    // Limpiar
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, 300, 300);

    // Dibujar edificio
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 300, 300);

    // Dibujar áreas
    Object.keys(areaPositions).forEach(area => {
        const pos = areaPositions[area];
        const x = (pos.x + 200) * scale;
        const z = (pos.z + 200) * scale;

        ctx.fillStyle = 'rgba(255, 170, 0, 0.3)';
        ctx.fillRect(x - 20, z - 20, 40, 40);

        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.arc(x, z, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    // Dibujar jugador
    const playerPos = controls.getObject().position;
    const playerX = (playerPos.x + 200) * scale;
    const playerZ = (playerPos.z + 200) * scale;

    ctx.fillStyle = '#00ff00';
    ctx.shadowColor = '#00ff00';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(playerX, playerZ, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

// Event Listeners
function setupEventListeners() {
    const onKeyDown = function (event) {
        switch (event.code) {
            case 'KeyW': moveForward = true; break;
            case 'KeyA': moveLeft = true; break;
            case 'KeyS': moveBackward = true; break;
            case 'KeyD': moveRight = true; break;
            case 'ShiftLeft': isRunning = true; break;
            case 'KeyE':
                interact();
                break;
            case 'KeyX':
                // Cerrar panel de información
                closeDetailPanel();
                break;
            case 'KeyI':
                // Toggle información del área actual
                showAreaInfo();
                break;
            case 'KeyM':
                // Toggle minimapa
                toggleMinimap();
                break;
            case 'Escape':
                // Toggle menú de navegación rápida
                event.preventDefault(); // Prevenir comportamiento por defecto
                toggleQuickMenu();
                break;
        }
    };

    const onKeyUp = function (event) {
        switch (event.code) {
            case 'KeyW': moveForward = false; break;
            case 'KeyA': moveLeft = false; break;
            case 'KeyS': moveBackward = false; break;
            case 'KeyD': moveRight = false; break;
            case 'ShiftLeft': isRunning = false; break;
        }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // Botones de HUD
    document.getElementById('toggle-map').addEventListener('click', () => {
        toggleMinimap();
    });

    document.getElementById('toggle-menu').addEventListener('click', () => {
        toggleQuickMenu();
    });

    // Botón de información del área
    document.getElementById('toggle-info').addEventListener('click', () => {
        showAreaInfo();
    });

    // Botón de SALIR
    document.getElementById('exit-app').addEventListener('click', () => {
        // Liberar el pointer lock
        controls.unlock();
        // Mostrar mensaje de confirmación
        const confirmExit = confirm('¿Deseas salir del recorrido virtual?\n\nPuedes volver haciendo clic en "Comenzar Recorrido"');
        if (confirmExit) {
            // Ocultar HUD
            document.getElementById('hud').style.display = 'none';
            // Mostrar panel de inicio
            document.getElementById('info-panel').style.display = 'block';
        } else {
            // Si cancela, volver a bloquear
            setTimeout(() => {
                controls.lock();
            }, 100);
        }
    });

    document.getElementById('close-detail').addEventListener('click', () => {
        closeDetailPanel();
    });

    document.getElementById('close-menu').addEventListener('click', () => {
        toggleQuickMenu();
    });

    // Navegación rápida por áreas
    document.querySelectorAll('.area-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const area = e.target.dataset.area;
            if (areaPositions[area]) {
                const pos = areaPositions[area];
                controls.getObject().position.set(pos.x, PLAYER_HEIGHT, pos.z);
                document.getElementById('quick-menu').style.display = 'none';
                // IMPORTANTE: Volver a bloquear el pointer después de teletransportarse
                setTimeout(() => {
                    controls.lock();
                }, 100);
            }
        });
    });

    // Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

// ============================================
// SISTEMA DE EFECTOS VISUALES Y ANIMACIONES
// ============================================

// Variables globales para animaciones
let animatedObjects = [];
let particleSystems = [];

// Sistema de partículas de polvo en el aire
function createDustParticles() {
    const particleCount = 500;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
        // Posiciones aleatorias en toda la planta
        positions[i * 3] = (Math.random() - 0.5) * 400;
        positions[i * 3 + 1] = Math.random() * 30;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 400;

        // Velocidad aleatoria para cada partícula
        velocities.push({
            x: (Math.random() - 0.5) * 0.01,
            y: Math.random() * 0.02 + 0.01,
            z: (Math.random() - 0.5) * 0.01
        });
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xCCCCCC,
        size: 0.15,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    particleSystem.userData.velocities = velocities;
    scene.add(particleSystem);
    particleSystems.push(particleSystem);
}

// Función para animar partículas
function animateParticles() {
    particleSystems.forEach(system => {
        const positions = system.geometry.attributes.position.array;
        const velocities = system.userData.velocities;

        for (let i = 0; i < positions.length / 3; i++) {
            // Actualizar posición
            positions[i * 3] += velocities[i].x;
            positions[i * 3 + 1] += velocities[i].y;
            positions[i * 3 + 2] += velocities[i].z;

            // Resetear partículas que salen del área
            if (positions[i * 3 + 1] > 30) {
                positions[i * 3 + 1] = 0;
            }

            // Mantener dentro de los límites
            if (Math.abs(positions[i * 3]) > 200) {
                positions[i * 3] = (Math.random() - 0.5) * 400;
            }
            if (Math.abs(positions[i * 3 + 2]) > 200) {
                positions[i * 3 + 2] = (Math.random() - 0.5) * 400;
            }
        }

        system.geometry.attributes.position.needsUpdate = true;
    });
}

// Agregar luces parpadeantes a las máquinas
function createBlinkingLights() {
    // Buscar todos los LEDs verdes y amarillos en las máquinas
    scene.traverse((object) => {
        if (object.isMesh && object.material.emissive) {
            const emissiveColor = object.material.emissive.getHex();

            // Si es un LED (tiene emisión de luz)
            if (object.material.emissiveIntensity > 0.5) {
                animatedObjects.push({
                    object: object,
                    originalIntensity: object.material.emissiveIntensity,
                    type: 'blink',
                    timer: Math.random() * Math.PI * 2, // Fase aleatoria
                    speed: emissiveColor === 0x00FF00 ? 0.02 : 0.05 // Verde más lento
                });
            }
        }
    });
}

// Animar luces parpadeantes
function animateBlinkingLights() {
    animatedObjects.forEach(obj => {
        if (obj.type === 'blink') {
            obj.timer += obj.speed;

            // Parpadeo suave con seno
            const intensity = obj.originalIntensity + Math.sin(obj.timer) * 0.3;
            obj.object.material.emissiveIntensity = Math.max(0.2, intensity);
        }
    });
}

// Animación de movimiento de bandas transportadoras
let conveyorBelts = [];

function setupConveyorAnimations() {
    scene.traverse((object) => {
        if (object.isGroup && object.children.length > 0) {
            // Buscar bandas transportadoras (tienen geometría de caja larga)
            object.children.forEach(child => {
                if (child.isMesh && child.geometry.type === 'BoxGeometry') {
                    const bbox = new THREE.Box3().setFromObject(child);
                    const size = bbox.getSize(new THREE.Vector3());

                    // Si es una banda (largo > 10 y altura pequeña)
                    if (size.x > 10 && size.y < 1) {
                        conveyorBelts.push({
                            mesh: child,
                            uvOffset: 0,
                            speed: 0.05
                        });
                    }
                }
            });
        }
    });
}

function animateConveyors() {
    conveyorBelts.forEach(belt => {
        belt.uvOffset += belt.speed * 0.01;
        if (belt.uvOffset > 1) belt.uvOffset = 0;

        // Animar textura UV si existe
        if (belt.mesh.material.map) {
            belt.mesh.material.map.offset.x = belt.uvOffset;
        }
    });
}

// Efecto de chispas en estaciones de soldadura
function createWeldingSparks(position) {
    const sparkCount = 20;
    const sparks = [];

    for (let i = 0; i < sparkCount; i++) {
        const spark = new THREE.Mesh(
            new THREE.SphereGeometry(0.05, 4, 4),
            new THREE.MeshBasicMaterial({
                color: 0xFFAA00,
                transparent: true,
                opacity: 1
            })
        );

        spark.position.copy(position);

        // Velocidad aleatoria
        spark.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.2,
            Math.random() * 0.3 + 0.1,
            (Math.random() - 0.5) * 0.2
        );

        spark.userData.gravity = -0.01;
        spark.userData.lifetime = 1; // 1 segundo de vida

        scene.add(spark);
        sparks.push(spark);
    }

    return sparks;
}

let weldingSparks = [];

function animateSparks(delta) {
    // Actualizar chispas existentes
    for (let i = weldingSparks.length - 1; i >= 0; i--) {
        const spark = weldingSparks[i];

        // Actualizar posición
        spark.position.add(spark.userData.velocity);
        spark.userData.velocity.y += spark.userData.gravity;

        // Reducir opacidad
        spark.userData.lifetime -= delta;
        spark.material.opacity = Math.max(0, spark.userData.lifetime);

        // Eliminar si murió
        if (spark.userData.lifetime <= 0) {
            scene.remove(spark);
            weldingSparks.splice(i, 1);
        }
    }
}

// Generar chispas periódicamente en área de soldadura
let sparkTimer = 0;
function updateWeldingEffects(delta) {
    sparkTimer += delta;

    if (sparkTimer > 2) { // Cada 2 segundos
        sparkTimer = 0;

        // Posiciones de estaciones de soldadura (área de ensamblaje)
        const weldingPositions = [
            new THREE.Vector3(110, 5, -55),
            new THREE.Vector3(110, 5, -30)
        ];

        weldingPositions.forEach(pos => {
            const newSparks = createWeldingSparks(pos);
            weldingSparks.push(...newSparks);
        });
    }
}

// Inicializar todos los efectos visuales
function initializeVisualEffects() {
    createDustParticles();

    // Esperar a que la escena esté cargada
    setTimeout(() => {
        createBlinkingLights();
        setupConveyorAnimations();
    }, 1000);
}

// Animación
function animate() {
    requestAnimationFrame(animate);

    if (controls.isLocked) {
        const time = performance.now();
        delta = (time - prevTime) / 1000;

        velocity.x -= velocity.x * 10.0 * delta;
        velocity.z -= velocity.z * 10.0 * delta;

        direction.z = Number(moveForward) - Number(moveBackward);
        direction.x = Number(moveRight) - Number(moveLeft);
        direction.normalize();

        const speed = isRunning ? RUN_SPEED : WALK_SPEED;

        if (moveForward || moveBackward) velocity.z -= direction.z * speed * delta;
        if (moveLeft || moveRight) velocity.x -= direction.x * speed * delta;

        controls.moveRight(-velocity.x * delta);
        controls.moveForward(-velocity.z * delta);

        // Mantener altura del jugador
        controls.getObject().position.y = PLAYER_HEIGHT;

        // Límites del mapa
        const pos = controls.getObject().position;
        pos.x = Math.max(-195, Math.min(195, pos.x));
        pos.z = Math.max(-195, Math.min(195, pos.z));

        prevTime = time;

        // Actualizar área y interacciones
        updateCurrentArea();
        checkInteraction();

        // Actualizar minimapa si está visible
        if (document.getElementById('minimap').style.display !== 'none') {
            drawMinimap();
        }
    }

    // ⭐ NUEVO: Animar todos los efectos visuales
    animateParticles();
    animateBlinkingLights();
    animateConveyors();
    animateSparks(delta);
    updateWeldingEffects(delta);

    renderer.render(scene, camera);
}

// Iniciar cuando se carga la página
window.addEventListener('load', init);
