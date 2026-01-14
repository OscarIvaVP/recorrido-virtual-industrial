# 🏭 Recorrido Virtual - Planta Industrial

![Three.js](https://img.shields.io/badge/Three.js-r128-blue)
![License](https://img.shields.io/badge/license-Educational-green)
![Status](https://img.shields.io/badge/status-Active-success)

Aplicación web interactiva en 3D para recorridos virtuales de plantas industriales, diseñada específicamente para educación en **Ingeniería Industrial**.

## 🎮 Demo en Vivo

👉 **[Ver Demo Aquí](https://TU-USUARIO.github.io/recorrido-virtual-industrial/)**

> Reemplaza `TU-USUARIO` con tu nombre de usuario de GitHub

---

## 🚀 Inicio Rápido

### Para Usuarios

1. **Abre `index.html`** en tu navegador (o visita el demo en vivo)
2. **Haz clic en "Comenzar Recorrido"**
3. **Controles básicos:**
   - `WASD` para moverte
   - `Mouse` para mirar
   - `Shift` para correr
4. **Para interactuar:**
   - Acércate a máquinas grandes (brillan en verde cuando estás cerca)
   - Presiona `E` para ver información
   - Presiona `X` para cerrar
5. **Navegación rápida:**
   - Presiona `ESC` para abrir menú de áreas
   - Presiona `M` para ver el mapa
   - Presiona `I` para info del área actual

### Para Desarrolladores

```bash
# Clonar el repositorio
git clone https://github.com/TU-USUARIO/recorrido-virtual-industrial.git

# Entrar al directorio
cd recorrido-virtual-industrial

# Abrir con servidor local (recomendado)
python -m http.server 8000

# O simplemente abre index.html en tu navegador
```

📖 **Ver documentación completa:** [Guía de Controles](MEJORAS_CONTROLES.md) | [Sistema de Interacción](CORRECCION_INTERACCION.md)

---

## ✨ Características Principales

- 🏭 **7 Áreas Industriales Completas** - Desde recepción hasta almacén
- ⚙️ **Máquinas con Texturas PBR Realistas** - Metal cepillado, acero pulido, vidrio
- 🎯 **Sistema de Interacción Mejorado** - Detección de 20m, highlight visual verde, información en tiempo real
- 🗺️ **Mini-mapa en Tiempo Real** - Toggle con tecla M, nunca te pierdas en la planta
- ⌨️ **Controles Toggle Intuitivos** - I, M, ESC funcionan como mostrar/ocultar
- 🔍 **Sistema de Debug Integrado** - Consola con información detallada para diagnóstico
- 🎓 **Contenido Educativo Detallado** - 8 equipos interactivos con especificaciones técnicas
- 🔦 **Iluminación Realista** - Luces industriales LED, sombras dinámicas PCF
- 🎨 **Materiales PBR** - 12 tipos diferentes de acabados industriales
- 📱 **Responsive Design** - Funciona en PC, tablet y móvil

---

## 🆕 Mejoras Recientes (Enero 2026)

### Sistema de Interacción Optimizado
- ✅ **Distancia de detección aumentada** de 10m a 20m - Mucho más fácil encontrar objetos interactivos
- ✅ **Highlight visual mejorado** - Los objetos brillan en verde con mayor intensidad (0.5) cuando estás cerca
- ✅ **Prompt informativo** - Muestra nombre del equipo y distancia exacta en metros
- ✅ **Sistema de debug completo** - Mensajes en consola para diagnóstico (F12)

### Controles Mejorados
- ✅ **Tecla X agregada** - Cierra paneles de información rápidamente
- ✅ **Tecla I agregada** - Toggle para ver información del área actual
- ✅ **ESC rediseñado** - Ahora funciona como toggle del menú sin bloquear movimiento
- ✅ **Gestión automática de PointerLock** - Bloquea/desbloquea cursor automáticamente

### Experiencia de Usuario
- ✅ **Controles tipo Toggle** - I, M y ESC funcionan como mostrar/ocultar (igual que el mapa)
- ✅ **Navegación fluida** - Ya no se bloquea el movimiento al usar menús
- ✅ **Indicadores visuales** - Botones muestran las teclas de atajo (M), (I), (ESC)
- ✅ **Feedback en consola** - Cada acción registra mensajes útiles para el usuario

📖 **Ver documentación completa:**
- [Corrección del Sistema de Interacción](CORRECCION_INTERACCION.md)
- [Mejoras de Controles](MEJORAS_CONTROLES.md)

---

## 🖼️ Capturas de Pantalla

### Área de Producción - Máquinas CNC
![CNC Area](https://via.placeholder.com/800x450?text=Captura+Area+CNC)

### Área de Ensamblaje - Robots Industriales
![Assembly Area](https://via.placeholder.com/800x450?text=Captura+Robots)

### Sistema de Control de Calidad
![Quality Control](https://via.placeholder.com/800x450?text=Captura+Calidad)

> **Nota:** Agrega tus propias capturas de pantalla reemplazando los placeholders

---

## 🎯 Áreas del Recorrido

| Área | Equipos Principales | Interactivos |
|------|---------------------|--------------|
| **1. Recepción** | Escritorio, sillas de espera | Panel informativo |
| **2. Producción** | 3 Máquinas CNC, 2 Prensas hidráulicas, Bandas transportadoras | ✅ |
| **3. Ensamblaje** | 3 Robots industriales, Mesas de trabajo, Estaciones de soldadura | ✅ |
| **4. Control de Calidad** | Estaciones de inspección CMM, Microscopios industriales | ✅ |
| **5. Almacén** | Estanterías industriales, 2 Montacargas, Sistema FIFO | ✅ |
| **6. Mantenimiento** | Banco de trabajo, Armarios de herramientas, Compresor | ✅ |
| **7. Oficinas** | 9 Cubículos, Sala de reuniones, Impresora | - |

**Total:** 50+ objetos 3D, 8 equipos interactivos

---

## 🎮 Controles

### 🚶 Movimiento
| Tecla | Función | Descripción |
|-------|---------|-------------|
| `W` | Avanzar | Camina hacia adelante |
| `S` | Retroceder | Camina hacia atrás |
| `A` | Izquierda | Camina a la izquierda |
| `D` | Derecha | Camina a la derecha |
| `Shift` | Correr | Velocidad 2x mientras mantienes presionado |
| `Mouse` | Mirar | Control de cámara primera persona (360°) |

### 🔍 Interacción con Equipos
| Tecla | Función | Descripción |
|-------|---------|-------------|
| `E` | Interactuar | Abre panel con información del equipo cercano (detección: 20m) |
| `X` | Cerrar panel | Cierra el panel de información y vuelve al juego |

### 🗺️ Navegación y Menús (Toggle)
| Tecla | Función | Tipo | Descripción |
|-------|---------|------|-------------|
| `I` | Info Área | Toggle ✅ | Muestra/Oculta información del área donde te encuentras |
| `M` | Minimapa | Toggle ✅ | Muestra/Oculta el minimapa con tu posición en tiempo real |
| `ESC` | Menú Áreas | Toggle ✅ | Abre/Cierra menú de teletransporte entre áreas |

> **Toggle:** Presiona una vez para abrir, presiona de nuevo para cerrar

### 🖱️ Botones en Pantalla (HUD)
- **Mapa (M)** - Alterna minimapa
- **Info Área (I)** - Alterna información del área actual
- **Menú (ESC)** - Abre menú de teletransporte
- **Salir** - Regresa a pantalla de inicio
- **× (en paneles)** - Cierra panel actual

### 💡 Consejos de Uso
1. **Usa F12** para abrir la consola del navegador y ver mensajes de debug
2. **Acércate a máquinas grandes** (CNC, robots, montacargas) para que aparezca el prompt verde
3. **Los objetos brillan en verde** cuando estás lo suficientemente cerca para interactuar
4. **El prompt muestra la distancia** en metros para saber qué tan cerca estás

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Three.js r128** - Motor 3D WebGL
- **JavaScript ES6** - Lógica de aplicación
- **HTML5** - Estructura
- **CSS3** - Estilos y animaciones

### Rendering
- **PBR Materials** - Materiales físicamente basados
- **Texturas Procedurales** - Generadas con Canvas API
- **Shadow Mapping** - Sombras dinámicas PCF
- **Tone Mapping** - ACES Filmic para realismo
- **Fog** - Profundidad atmosférica

### Controles
- **PointerLockControls** - Control de cámara FPS
- **WASD Movement** - Sistema de movimiento fluido

---

## 📚 Documentación Técnica

### 📖 Guías de Usuario
- 📄 [Corrección del Sistema de Interacción](CORRECCION_INTERACCION.md) - Cómo usar la tecla E y objetos interactivos
- 📄 [Mejoras de Controles](MEJORAS_CONTROLES.md) - Guía completa de controles toggle (I, M, ESC, X)

### 🔧 Documentación Técnica
- 📄 [Guía de Texturas PBR](TEXTURAS_README.md) - Sistema de materiales completo
- 📄 [Cambios Implementados](CAMBIOS_IMPLEMENTADOS.md) - Historial de mejoras
- 📄 [Efectos Visuales](EFECTOS_VISUALES_IMPLEMENTADOS.md) - Partículas, luces, animaciones
- 📄 [Mejoras de UX](MEJORAS_UX_APLICADAS.md) - Experiencia de usuario

### 🚀 Despliegue
- 📄 [Guía de GitHub Pages](GUIA_GITHUB_PAGES.md) - Cómo publicar tu versión

---

## 🚀 Instalación Local

### Opción 1: Doble Clic (Más Fácil)
1. Descarga el repositorio
2. Doble clic en `index.html`
3. ¡Listo!

### Opción 2: Servidor Local (Recomendado)

```bash
# Con Python 3
python -m http.server 8000

# Con Node.js
npx http-server

# Con PHP
php -S localhost:8000
```

Luego abre: `http://localhost:8000`

---

## 📦 Estructura del Proyecto

```
recorrido-virtual-industrial/
├── index.html                          # Página principal
├── app.js                              # Lógica 3D (3100+ líneas)
├── style.css                           # Estilos (460 líneas)
│
├── README.md                           # Documentación principal (este archivo)
│
├── Guías de Usuario/
│   ├── CORRECCION_INTERACCION.md       # Sistema de interacción (E)
│   └── MEJORAS_CONTROLES.md            # Controles toggle (I, M, ESC, X)
│
└── Documentación Técnica/
    ├── TEXTURAS_README.md              # Sistema de materiales PBR
    ├── CAMBIOS_IMPLEMENTADOS.md        # Historial de cambios
    ├── EFECTOS_VISUALES_IMPLEMENTADOS.md # Efectos y animaciones
    ├── MEJORAS_UX_APLICADAS.md         # Mejoras de experiencia
    └── GUIA_GITHUB_PAGES.md            # Guía de publicación
```

---

## 🎨 Sistema de Materiales PBR

### Metales Disponibles
- **Metal Pintado** - Carcasas de máquinas (Metalness: 0.8)
- **Metal Cepillado** - Acero inoxidable (Metalness: 0.9)
- **Acero Pulido** - Componentes brillantes (Metalness: 1.0)
- **Aluminio** - Marcos y estructuras (Metalness: 0.85)
- **Metal Oxidado** - Envejecido (Metalness: 0.6)

### Otros Materiales
- **Plástico Rugoso** - Paneles de control
- **Plástico Brillante** - Carcasas
- **Vidrio** - Ventanas de protección (Opacity: 0.4)
- **Caucho** - Bandas transportadoras
- **Concreto** - Suelo industrial
- **Madera** - Escritorios y muebles

---

## 🎓 Uso Educativo

### Ideal para:

✅ **Cursos Universitarios**
- Distribución de Planta
- Procesos Industriales
- Seguridad Industrial
- Logística y Almacenes
- Mantenimiento Industrial

✅ **Capacitación Empresarial**
- Inducción de personal nuevo
- Simulación de procesos
- Reconocimiento de equipos
- Procedimientos de seguridad

✅ **Educación a Distancia**
- Clases virtuales síncronas
- Material de apoyo asíncrono
- Prácticas sin acceso físico
- Evaluaciones interactivas

### Actividades Sugeridas

📝 [Ver 22 Actividades Educativas Completas](https://github.com/TU-USUARIO/recorrido-virtual-industrial/issues/1)

1. Análisis de Layout (SLP)
2. Diagrama de Recorrido
3. Matriz de Riesgos
4. Plan de Mantenimiento
5. Value Stream Mapping
6. Auditoría 5S
7. Y muchas más...

---

## 🔧 Personalización

### Cambiar Colores

En `style.css`, busca las variables:
```css
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    --background-color: #1e3c72;
}
```

### Agregar Nuevas Máquinas

En `app.js`, crea una nueva función:
```javascript
function createNuevaMaquina() {
    const group = new THREE.Group();
    // Tu código aquí
    return group;
}
```

### Modificar Controles

Busca en `app.js`:
```javascript
const WALK_SPEED = 50;  // Velocidad caminando
const RUN_SPEED = 100;  // Velocidad corriendo
```

---

## 🐛 Solución de Problemas

### ❌ "La tecla E no responde"
**Causas comunes:**
1. **No estás cerca de un equipo interactivo** → Acércate más (distancia: 20m)
2. **El prompt verde no aparece** → Busca máquinas CNC, robots, montacargas en áreas de Producción/Ensamblaje/Almacén
3. **PointerLock no está activo** → Haz clic en pantalla para activar

**Solución:**
- Abre la consola del navegador (F12)
- Debe decir "Total de objetos interactivos: 8"
- Al presionar E, debe decir "Tecla E presionada"
- Ver [Guía de Interacción](CORRECCION_INTERACCION.md) para detalles

### ❌ "No puedo mover mi personaje"
**Causas comunes:**
1. **Hay un menú abierto** → Presiona ESC o X para cerrar
2. **Cursor no está bloqueado** → Haz clic en pantalla
3. **Estás en pantalla de inicio** → Haz clic en "Comenzar Recorrido"

### ❌ "ESC bloquea el movimiento"
**Solución:** ✅ Este problema ya fue corregido. ESC ahora funciona como toggle sin bloquear movimiento.

### ❌ "No encuentro objetos interactivos"
**Ubicaciones de equipos interactivos:**
- **Área de Producción** (-80, -80): 3 CNCs, 2 prensas, banda transportadora, compresor
- **Área de Ensamblaje** (80, -80): 3 robots industriales
- **Control de Calidad** (80, 80): 3 estaciones CMM
- **Almacén** (-80, 80): 2 montacargas, estanterías

Usa el menú (ESC) para teletransportarte a estas áreas.

### 🔍 Herramientas de Debug
Abre la consola del navegador (F12) para ver:
- Lista de todos los objetos interactivos al inicio
- Mensajes cuando detectas objetos cerca
- Confirmación cuando presionas E
- Información de distancia a equipos

### Otros Problemas

**Rendimiento en Móviles**
- **Problema:** FPS bajo en dispositivos móviles antiguos
- **Solución:** Reducir calidad de sombras o desactivarlas

**Texturas No Cargan**
- **Problema:** CDN bloqueado por firewall
- **Solución:** Descargar Three.js localmente

**Controles No Responden**
- **Problema:** PointerLock no funciona en iframe
- **Solución:** Abrir en pestaña nueva

---

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Si quieres mejorar el proyecto:

1. Fork el repositorio
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Áreas de Mejora Bienvenidas:
- [ ] Modelos 3D GLTF de equipos reales
- [ ] Sistema de audio ambiental
- [ ] Animaciones de máquinas funcionando
- [ ] Más áreas industriales
- [ ] Modo multijugador (opcional)
- [ ] Soporte VR (WebXR)

---

## 📊 Estadísticas del Proyecto

### Código
- **Líneas de Código Total:** ~3,700+
  - `app.js`: 3,123 líneas
  - `style.css`: 460 líneas
  - `index.html`: 113 líneas
- **Funciones JavaScript:** 80+
- **Event Listeners:** 15+

### Contenido 3D
- **Objetos 3D:** 200+
- **Materiales PBR:** 12 tipos diferentes
- **Texturas Procedurales:** 5 (concreto, metal, vidrio, caucho, madera)
- **Equipos Interactivos:** 8 con información detallada
  - 3 Máquinas CNC
  - 2 Prensas hidráulicas
  - 1 Sistema de banda transportadora
  - 1 Compresor industrial
  - 3 Robots de ensamblaje
  - 3 Estaciones de calidad CMM
  - 2 Montacargas
  - 1 Sistema de estanterías

### Características
- **Áreas Completas:** 7 (Recepción, Producción, Ensamblaje, Calidad, Almacén, Mantenimiento, Oficinas)
- **Sistema de Controles:** 11 teclas + botones en pantalla
- **Distancia de Detección:** 20 metros
- **Sistema de Debug:** Completo con logs en consola

### Rendimiento
- **Tamaño Total:** < 100 KB (sin CDNs)
- **Three.js:** ~600 KB (desde CDN)
- **Tiempo de Carga:** < 3 segundos

### Documentación
- **Archivos MD:** 8 documentos
- **Palabras Totales:** ~15,000+
- **Guías de Usuario:** 2
- **Guías Técnicas:** 5

---

## ❓ Preguntas Frecuentes (FAQ)

### ¿Cómo encuentro los objetos interactivos?

Los objetos interactivos están en 4 áreas principales:
- **Producción** (oeste): Máquinas CNC grandes, prensas
- **Ensamblaje** (este): Robots industriales
- **Almacén** (noroeste): Montacargas amarillos
- **Calidad** (noreste): Estaciones de medición

Usa ESC → Menú para teletransportarte a cada área.

### ¿Por qué la tecla E no funciona?

1. Verifica que el prompt verde aparezca (significa que hay un objeto cerca)
2. Acércate más al objeto (distancia máxima: 20m)
3. Abre la consola (F12) para ver mensajes de debug
4. Lee la [Guía de Interacción](CORRECCION_INTERACCION.md)

### ¿Cómo cierro los paneles de información?

Tres formas:
1. Presiona la tecla `X`
2. Haz clic en el botón `×` (esquina superior derecha)
3. Si es info del área, presiona `I` nuevamente

### ¿Qué significa "Toggle"?

Toggle significa que la misma tecla abre y cierra:
- Presiona `M` → Mapa aparece
- Presiona `M` otra vez → Mapa desaparece

Las teclas con toggle son: `I`, `M` y `ESC`

### ¿Cómo uso el sistema de debug?

1. Presiona `F12` para abrir la consola del navegador
2. Al iniciar verás la lista de objetos interactivos
3. Cada acción (E, X, I, M, ESC) muestra mensajes
4. Útil para diagnosticar problemas

### ¿Funciona en móviles?

Sí, pero con limitaciones:
- ✅ Funciona en tablets modernas
- ⚠️ Rendimiento limitado en móviles antiguos
- ⚠️ PointerLock puede no funcionar en iOS
- 💡 Recomendado: PC o laptop con Chrome/Firefox

### ¿Puedo personalizar el proyecto?

¡Por supuesto! El código es abierto:
- Modifica colores en `style.css`
- Agrega equipos en `app.js`
- Ajusta velocidades (WALK_SPEED, RUN_SPEED)
- Ver sección [Personalización](#-personalización)

### ¿Necesito instalar algo?

No. Solo necesitas:
- Un navegador moderno (Chrome, Firefox, Edge)
- Conexión a internet (para cargar Three.js desde CDN)
- O descarga Three.js localmente para uso offline

---

## 📝 Licencia

Este proyecto está bajo **Licencia Educativa**.

✅ **Permitido:**
- Uso educativo y académico
- Modificación para aprendizaje
- Compartir con atribución

❌ **No Permitido:**
- Uso comercial sin permiso
- Redistribución sin atribución

---

## 👤 Autor

**[Tu Nombre Completo]**

- 🎓 Estudiante/Docente de Ingeniería Industrial
- 🏫 [Tu Universidad]
- 📧 Email: tu.email@ejemplo.com
- 💼 LinkedIn: [linkedin.com/in/tu-perfil](https://linkedin.com/in/tu-perfil)
- 🐙 GitHub: [@TU-USUARIO](https://github.com/TU-USUARIO)

---

## 🙏 Agradecimientos

- **Three.js Team** - Por el increíble motor 3D
- **Poly Haven** - Por las texturas PBR gratuitas
- **GitHub Pages** - Por el hosting gratuito
- **Mi Universidad** - Por el apoyo educativo

---

## 📞 Contacto y Soporte

### ¿Tienes preguntas?

- 💬 Abre un [Issue](https://github.com/TU-USUARIO/recorrido-virtual-industrial/issues)
- 📧 Envía un email a: tu.email@ejemplo.com
- 💼 Conéctate en [LinkedIn](https://linkedin.com/in/tu-perfil)

### ¿Te gustó el proyecto?

⭐ **¡Dale una estrella al repositorio!**

---

## 🔗 Enlaces Útiles

- 📖 [Documentación Three.js](https://threejs.org/docs/)
- 🎨 [Texturas PBR Gratuitas](https://polyhaven.com/)
- 🚀 [GitHub Pages Docs](https://docs.github.com/pages)
- 🎓 [Curso de Three.js](https://threejs-journey.com/)

---

## 📈 Roadmap Futuro

### ✅ Versión 1.5 (Completada - Enero 2026)
- [x] Sistema de interacción mejorado (distancia 20m)
- [x] Highlight visual verde para objetos
- [x] Controles toggle (I, M, ESC)
- [x] Tecla X para cerrar paneles
- [x] Sistema de debug completo
- [x] Gestión automática de PointerLock
- [x] Documentación completa de usuario

### Versión 2.0 (Próximamente)
- [ ] Importar modelos GLTF reales de equipos industriales
- [ ] Sistema de audio 3D espacial (sonidos de máquinas)
- [ ] Más efectos de partículas (chispas de soldadura, vapor)
- [ ] Modo día/noche con transición suave
- [ ] Sistema de misiones/objetivos educativos
- [ ] Tecla H para ayuda contextual
- [ ] Tutorial interactivo al inicio
- [ ] Sistema de logros/badges educativos

### Versión 3.0 (Largo Plazo)
- [ ] Multiplayer con WebRTC (visitas guiadas grupales)
- [ ] Soporte VR (Meta Quest, PSVR)
- [ ] Editor de plantas personalizado (drag & drop)
- [ ] Base de datos expandida (50+ equipos)
- [ ] Exportar informes PDF de recorridos
- [ ] Modo de evaluación para profesores
- [ ] Analytics de uso educativo
- [ ] Integración con LMS (Moodle, Canvas)

---

<div align="center">

**Hecho con ❤️ para la educación en Ingeniería Industrial**

[⬆ Volver arriba](#-recorrido-virtual---planta-industrial)

</div>
