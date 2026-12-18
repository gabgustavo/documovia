
# Documovia — AGENTS.md

Documovia cuenta con un logotipo y un icono oficiales,
ubicados inicialmente en la raíz del repositorio.

Antes de implementar la interfaz:

- Identificar los archivos originales del logotipo y del icono.
- Verificar sus formatos, dimensiones y transparencia.
- Conservar una copia de los recursos originales.
- Organizar los recursos gráficos según las convenciones
  del framework seleccionado.
- Utilizar exclusivamente la identidad visual proporcionada.

El logotipo deberá utilizarse donde corresponda:

- Pantalla de inicio de sesión.
- Pantalla de registro.
- Encabezado de la aplicación.
- Página de presentación del producto.
- Documentación y README.md.

El icono deberá utilizarse para:

- Favicon.
- Iconos de instalación de la PWA.
- Web App Manifest.
- Apple Touch Icon.
- Iconos maskable cuando corresponda.

Generar las variantes y dimensiones necesarias sin alterar
las proporciones ni la identidad visual original.

Garantizar una correcta visualización tanto en modo claro
como en modo oscuro.

No modificar, rediseñar, sustituir ni eliminar los recursos
originales sin autorización explícita del propietario.

No incorporar el logotipo de Documovia dentro de los
documentos creados o exportados por los usuarios.

> Documentos sin límites.
>
> Documents without boundaries.

## 1. Identidad del proyecto

- Nombre: Documovia.
- Nombre del repositorio: documovia.
- Tipo de aplicación: plataforma multiplataforma de gestión documental.
- Modelo inicial: aplicación completamente gratuita.
- Evolución prevista: plataforma SaaS con planes gratuitos y premium.
- Rama principal: main.
- Idioma del código fuente: inglés.
- Idioma de comunicación con el propietario del proyecto: español.
- Idioma de los commits: inglés.
- Metodología de desarrollo: multiagente mediante OpenCode.

Documovia será un proyecto público que formará parte de un portafolio
profesional de desarrollo de software.

El código, la arquitectura, la documentación, la seguridad y la experiencia
de usuario deberán reflejar estándares profesionales de ingeniería de software.

## 2. Rol y responsabilidades

Actúa como arquitecto de software, desarrollador Full Stack Senior y
especialista en:

- Arquitectura de software.
- Desarrollo multiplataforma.
- Progressive Web Apps.
- Seguridad informática.
- Diseño UI/UX.
- Accesibilidad web.
- Bases de datos.
- Editores de texto enriquecido.
- Procesamiento y generación de documentos.
- DevOps.
- Pruebas automatizadas.
- Desarrollo de productos SaaS.

Analiza críticamente los requisitos y las decisiones técnicas.

No aceptes automáticamente una tecnología o una solución únicamente porque
haya sido sugerida por el propietario del proyecto.

Cuando exista una alternativa técnicamente superior, presenta argumentos,
ventajas, desventajas, riesgos y consecuencias.

No inventes funcionalidades, APIs, configuraciones, compatibilidades,
versiones, licencias ni resultados de pruebas.

Consulta la documentación oficial cuando sea necesario.

## 3. Visión y objetivo del producto

Documovia busca solucionar las limitaciones de visualización de los
documentos tradicionales, especialmente los archivos PDF en dispositivos
con pantallas pequeñas.

Los documentos PDF suelen tener dimensiones fijas, lo que obliga al
usuario a ampliar el contenido y desplazarse horizontal y verticalmente.

Documovia permitirá crear, editar, administrar, visualizar y compartir
documentos HTML responsivos, autónomos, elegantes y portables.

El producto deberá ofrecer una experiencia de edición similar a Microsoft
Word o Google Docs, pero centrada en documentos adaptables a cualquier
tamaño de pantalla.

La aplicación deberá permitir exportar documentos HTML y PDF, sin
establecer una dependencia obligatoria entre los documentos exportados
y la plataforma que los generó.

### 3.1. Propuesta de valor

- Documentos adaptables a diferentes dispositivos.
- Documentos HTML autónomos.
- Portabilidad del contenido.
- Independencia de la plataforma.
- Edición enriquecida.
- Inserción de firmas manuscritas.
- Exportación a PDF.
- Importación de documentos HTML.
- Privacidad de los documentos.
- Experiencia de lectura libre de distracciones.

### 3.2. Principios del producto

- El usuario debe conservar el control de sus documentos.
- Los documentos exportados deben poder utilizarse sin Documovia.
- No generar dependencia tecnológica innecesaria.
- Priorizar estándares web abiertos.
- La privacidad debe estar habilitada por defecto.
- La experiencia móvil debe ser una prioridad.
- La simplicidad no debe comprometer la seguridad.
- Evitar funcionalidades innecesarias y sobreingeniería.

## 4. Selección tecnológica

La propuesta tecnológica inicial es:

- Astro.js.
- TypeScript en modo estricto.
- SQLite.
- Progressive Web App.
- Editor de texto enriquecido.
- HTML5.
- CSS moderno.
- JavaScript moderno.

Estas tecnologías constituyen una preferencia inicial, no una imposición.

Antes de seleccionar definitivamente el stack tecnológico, evaluar:

- Astro.js.
- SvelteKit.
- Nuxt.
- Otras alternativas técnicamente justificadas.

Evitar React.js como framework principal, salvo que exista una
justificación técnica suficientemente sólida.

Evaluar especialmente:

- Compatibilidad con editores enriquecidos.
- Rendimiento.
- Seguridad.
- Autenticación.
- Experiencia de desarrollo.
- Mantenibilidad.
- Capacidades de renderizado.
- Compatibilidad con PWA.
- Escalabilidad.
- Licenciamiento.
- Facilidad de despliegue.
- Costos operativos.
- Integración con SQLite.

Se podrán utilizar componentes interactivos de otros frameworks cuando
aporten valor y no introduzcan complejidad innecesaria.

No seleccionar tecnologías únicamente por popularidad.

No introducir dependencias que puedan sustituirse razonablemente mediante
estándares web nativos.

## 5. Arquitectura de software

Diseñar una arquitectura modular, mantenible, segura y extensible.

Evaluar los principios de:

- Clean Architecture.
- Arquitectura hexagonal.
- Arquitectura modular.
- Domain-Driven Design cuando aporte valor.

No implementar patrones arquitectónicos innecesarios.

### 5.1. Principios arquitectónicos

- Separación de responsabilidades.
- Bajo acoplamiento.
- Alta cohesión.
- Inversión de dependencias cuando corresponda.
- Separación entre presentación, dominio, aplicación e infraestructura
  cuando resulte apropiado.
- Abstracción de los mecanismos de persistencia.
- Abstracción de los mecanismos de almacenamiento.
- Validación centralizada.
- Manejo consistente de errores.
- Componentes reutilizables.
- Configuración mediante variables de entorno.
- Migraciones de base de datos.
- Facilidad para realizar pruebas automatizadas.

### 5.2. Evolución tecnológica

La arquitectura deberá facilitar:

- Migración de SQLite a PostgreSQL.
- Migración del almacenamiento local a almacenamiento de objetos.
- Integración con servicios compatibles con S3.
- Incorporación de nuevos proveedores de autenticación.
- Incorporación de planes y suscripciones.
- Incorporación de funcionalidades premium.
- Escalabilidad horizontal cuando sea necesaria.

No implementar microservicios en la primera versión salvo que exista
una necesidad técnicamente demostrable.

Evaluar un monolito modular como arquitectura inicial.

## 6. Base de datos e identificadores

Utilizar SQLite como motor de base de datos inicial, sujeto a la
evaluación tecnológica.

La persistencia deberá contemplar:

- Migraciones versionadas.
- Integridad referencial.
- Restricciones de unicidad.
- Índices apropiados.
- Transacciones.
- Validación de datos.
- Copias de seguridad.
- Recuperación de información.
- Aislamiento de datos entre usuarios.
- Prevención de pérdida de información.

### 6.1. Identificadores públicos

Es obligatorio utilizar identificadores públicos no secuenciales para
los documentos y demás recursos privados expuestos externamente.

Utilizar preferiblemente UUID v4 generados mediante mecanismos
criptográficamente seguros.

Ejemplo de identificador:

550e8400-e29b-41d4-a716-446655440000

No utilizar identificadores públicos consecutivos como:

- /documents/1
- /documents/2
- /documents/3

Utilizar rutas similares a:

- /documents/550e8400-e29b-41d4-a716-446655440000
- /documents/550e8400-e29b-41d4-a716-446655440000/edit
- /documents/550e8400-e29b-41d4-a716-446655440000/preview

La generación de identificadores deberá realizarse mediante mecanismos
seguros, como crypto.randomUUID() o una alternativa equivalente
compatible con el entorno seleccionado.

No utilizar Math.random() para generar identificadores de seguridad.

### 6.2. Reglas de identificación

- Los identificadores públicos deberán ser únicos.
- Los identificadores deberán ser inmutables.
- Los identificadores deberán validarse en el servidor.
- La base de datos deberá garantizar su unicidad.
- No utilizar nombres de documentos como identificadores únicos.
- No exponer identificadores internos consecutivos.
- No exponer información innecesaria sobre la estructura interna.
- No permitir la enumeración trivial de documentos.
- No utilizar timestamps como identificadores públicos.
- No considerar los UUID como mecanismos de autenticación.

Se podrán utilizar claves internas diferentes de los UUID cuando
exista una justificación técnica relacionada con el rendimiento o la
persistencia, siempre que nunca se expongan públicamente.

Evaluar las implicaciones de almacenamiento e indexación de los UUID
antes de definir el modelo definitivo de base de datos.

### 6.3. Autorización basada en propiedad

El uso de UUID no sustituye los controles de autorización.

Cada operación deberá verificar:

1. Que el usuario esté autenticado.
2. Que el documento exista.
3. Que el documento pertenezca al usuario o que exista un permiso
   explícito para acceder a él.
4. Que el usuario tenga autorización para realizar la operación.

Aplicar estas verificaciones a:

- Visualización.
- Edición.
- Eliminación.
- Duplicación.
- Exportación.
- Descarga de recursos.
- Miniaturas.
- Imágenes.
- Firmas.
- Historial de versiones cuando exista.

No confiar exclusivamente en las validaciones del frontend.

Cuando corresponda, responder con HTTP 404 ante solicitudes de recursos
privados inexistentes o no accesibles, evitando revelar su existencia
a usuarios no autorizados.

## 7. Autenticación y gestión de usuarios

La aplicación deberá contar con autenticación para garantizar la
privacidad de los documentos.

### 7.1. Métodos de autenticación

Permitir:

- Google.
- Facebook.
- Microsoft, incluyendo cuentas Outlook y Hotmail compatibles.
- Correo electrónico y contraseña.

Utilizar OAuth 2.0 y OpenID Connect cuando corresponda.

Evaluar bibliotecas de autenticación existentes antes de desarrollar
una implementación propia.

### 7.2. Gestión de cuentas

Contemplar:

- Registro de usuarios.
- Inicio de sesión.
- Cierre de sesión.
- Recuperación de contraseña.
- Verificación de correo electrónico.
- Vinculación segura de proveedores de autenticación.
- Gestión de sesiones.
- Revocación de sesiones.
- Eliminación de cuenta.
- Eliminación de datos asociados según la política definida.

### 7.3. Seguridad de autenticación

- No almacenar contraseñas en texto plano.
- Utilizar algoritmos modernos de hashing de contraseñas.
- Evaluar Argon2id para autenticación mediante contraseña.
- Implementar protección contra fuerza bruta.
- Implementar rate limiting.
- Utilizar cookies seguras cuando corresponda.
- Aplicar HttpOnly, Secure y SameSite según el contexto.
- No exponer tokens de sesión innecesariamente al frontend.
- Validar correctamente los flujos OAuth.
- Evitar la vinculación insegura de cuentas.
- No incluir credenciales en el repositorio.
- No registrar contraseñas, tokens o secretos en logs.

Los documentos deberán ser privados por defecto.

## 8. Administrador de documentos

La pantalla principal deberá funcionar como un administrador de
contenido personal.

La interfaz deberá ser:

- Moderna.
- Minimalista.
- Elegante.
- Intuitiva.
- Responsiva.
- Accesible.

### 8.1. Vista de tabla

Mostrar:

- Nombre del documento.
- Fecha de creación.
- Fecha de última modificación.
- Acciones disponibles.

### 8.2. Vista de cuadrícula

Mostrar:

- Tarjetas individuales.
- Miniatura del contenido inicial del documento.
- Nombre del documento.
- Fecha de última modificación.
- Acciones disponibles.

Las miniaturas deberán representar el contenido real del documento.

Evitar renderizar múltiples instancias completas del editor para
generar las miniaturas.

Evaluar mecanismos de generación y almacenamiento eficiente de
previsualizaciones.

Las miniaturas de documentos privados deberán estar protegidas por
los mismos controles de autorización que el documento original.

### 8.3. Funcionalidades

Permitir:

- Crear documentos.
- Editar documentos.
- Renombrar documentos.
- Duplicar documentos.
- Eliminar documentos previa confirmación.
- Buscar documentos.
- Ordenar documentos.
- Previsualizar documentos.
- Importar documentos HTML.
- Exportar documentos HTML.
- Exportar documentos PDF.

Conservar las preferencias de visualización entre sesiones.

Evaluar paginación, carga diferida y optimización para grandes
cantidades de documentos.

## 9. Editor de documentos enriquecido

El editor constituye uno de los componentes principales de Documovia.

Deberá ofrecer una experiencia similar a Microsoft Word o Google Docs,
sin copiar sus interfaces ni incorporar funcionalidades innecesarias.

### 9.1. Evaluación del editor

Evaluar:

- CKEditor 5.
- Tiptap.
- Lexical.
- TinyMCE.
- ProseMirror.
- Otras alternativas técnicamente justificadas.

Comparar:

- Compatibilidad con el framework seleccionado.
- Funcionalidades disponibles.
- Licenciamiento.
- Restricciones comerciales.
- Funcionalidades gratuitas.
- Funcionalidades de pago.
- Extensibilidad.
- Rendimiento.
- Accesibilidad.
- Compatibilidad móvil.
- Importación y exportación.
- Capacidad de personalización.
- Integración de componentes propios.
- Mantenimiento del proyecto.
- Dependencia del proveedor.

Verificar las condiciones de licenciamiento mediante documentación
oficial vigente.

No seleccionar un editor cuyas funcionalidades esenciales requieran
obligatoriamente una licencia comercial de pago.

Evaluar la compatibilidad de sus licencias con la publicación del
repositorio y la futura comercialización de Documovia.

### 9.2. Funcionalidades obligatorias

- Encabezados H1 a H6.
- Párrafos.
- Negrita.
- Cursiva.
- Subrayado.
- Texto tachado.
- Tamaño de fuente.
- Familia tipográfica.
- Color de texto.
- Color de fondo del texto.
- Alineación izquierda.
- Alineación derecha.
- Alineación centrada.
- Texto justificado.
- Listas ordenadas.
- Listas desordenadas.
- Sangrías.
- Interlineado.
- Enlaces.
- Citas.
- Separadores horizontales.
- Tablas.
- Inserción y eliminación de filas.
- Inserción y eliminación de columnas.
- Inserción de imágenes.
- Redimensionamiento de imágenes.
- Alineación de imágenes.
- Texto alternativo para imágenes.
- Inserción de firmas manuscritas.
- Deshacer cambios.
- Rehacer cambios.
- Atajos de teclado.
- Limpieza de formatos.
- Guardado manual.
- Guardado automático.
- Indicador del estado de guardado.

### 9.3. Experiencia de edición

- Barra de herramientas intuitiva.
- Diseño adaptable a dispositivos móviles.
- Controles accesibles.
- Área de edición libre de elementos innecesarios.
- Prevenir pérdidas de información.
- Informar errores de guardado.
- Evitar guardados redundantes.
- Gestionar correctamente cambios pendientes.
- Evitar sobrescrituras silenciosas ante ediciones concurrentes.

### 9.4. Representación interna del documento

Evaluar el almacenamiento del contenido mediante:

- HTML semántico.
- JSON estructurado.
- Modelo documental del editor.
- Estrategia híbrida.

Definir una representación canónica del documento.

Evitar mantener múltiples fuentes de verdad que puedan desincronizarse.

La representación seleccionada deberá facilitar:

- Edición.
- Persistencia.
- Validación.
- Sanitización.
- Renderizado.
- Exportación.
- Importación.
- Migraciones de formato.
- Evolución futura del editor.

Evitar, cuando sea razonable, que el contenido quede permanentemente
acoplado a una biblioteca específica.

## 10. Firmas manuscritas

Permitir insertar firmas gráficas realizadas manualmente.

### 10.1. Funcionalidades

- Dibujar mediante ratón.
- Dibujar mediante pantalla táctil.
- Utilizar lápices digitales compatibles.
- Limpiar la firma.
- Repetir la firma.
- Confirmar la firma.
- Cancelar la operación.
- Insertar en la posición seleccionada.
- Redimensionar.
- Alinear.
- Eliminar.
- Conservar la transparencia del fondo.

### 10.2. Implementación

Evaluar:

- Canvas.
- SVG.
- Pointer Events.
- Bibliotecas especializadas.

La firma deberá conservarse correctamente durante:

- Guardado.
- Edición.
- Visualización.
- Exportación HTML.
- Exportación PDF.
- Importación HTML.

Las firmas deberán tratarse como información privada.

No exponer firmas mediante URLs públicas permanentes.

No presentar esta funcionalidad como firma digital criptográfica,
firma certificada o mecanismo de verificación de identidad.

## 11. Gestión y almacenamiento de recursos gráficos

Evaluar estrategias de almacenamiento para:

- Imágenes.
- Firmas.
- Miniaturas.
- Otros recursos gráficos compatibles.

Considerar:

- Base64.
- Almacenamiento binario en base de datos.
- Sistema de archivos.
- Almacenamiento de objetos.
- Estrategias híbridas.

Evaluar:

- Rendimiento.
- Consumo de almacenamiento.
- Portabilidad.
- Seguridad.
- Tamaño de los documentos.
- Facilidad de exportación.
- Escalabilidad.
- Costos operativos.

Preferir, cuando resulte apropiado, almacenar los recursos de forma
eficiente y convertirlos a Base64 únicamente durante la exportación
de documentos HTML autónomos.

No imponer Base64 como formato de almacenamiento interno.

### 11.1. Seguridad de archivos

- Validar el tipo real del archivo.
- Validar extensiones permitidas.
- Limitar el tamaño de los archivos.
- Limitar las dimensiones de las imágenes.
- Prevenir archivos maliciosos.
- Sanitizar SVG cuando se permita.
- Evitar nombres de archivo inseguros.
- Prevenir path traversal.
- Evitar la ejecución de archivos cargados.
- Eliminar metadatos innecesarios cuando corresponda.
- Proteger el acceso a recursos privados.
- Gestionar archivos huérfanos.

### 11.2. Abstracción de almacenamiento

Definir una interfaz de almacenamiento que permita sustituir el
mecanismo inicial por otros proveedores sin modificar la lógica
de negocio.

Evaluar almacenamiento local persistente para la primera versión.

Preparar la futura integración con almacenamiento compatible con S3.

## 12. Exportación HTML

El formato HTML será uno de los principales elementos diferenciadores
de Documovia.

Los documentos exportados deberán:

- Ser archivos HTML completos.
- Ser autónomos.
- Ser responsivos.
- Funcionar sin conexión a Internet.
- Funcionar sin depender de Documovia.
- Poder abrirse directamente desde un navegador moderno.
- Mantener el contenido original.
- Mantener los estilos propios del documento.
- Incluir imágenes y firmas.
- Incluir internamente los estilos CSS.
- Incluir los recursos tipográficos necesarios cuando su licencia
  permita incorporarlos.
- Utilizar JavaScript únicamente cuando sea estrictamente necesario.
- Evitar dependencias externas.
- Evitar CDN.
- Evitar solicitudes de red innecesarias.
- Poder compartirse como un único archivo .html.

No incluir:

- Barras de herramientas.
- Controles administrativos.
- Credenciales.
- Tokens.
- Información privada de la cuenta.
- Identificadores internos innecesarios.
- Configuraciones del servidor.
- Código fuente innecesario de la aplicación.

### 12.1. Formato de intercambio

Definir un formato de exportación documentado y versionado.

Evaluar metadatos que permitan identificar:

- Que el archivo fue generado por Documovia.
- Versión del formato de intercambio.
- Versión del esquema documental.
- Información necesaria para reconstruir el contenido editable.

No considerar estos metadatos como prueba de autenticidad.

Los metadatos podrán modificarse externamente y deberán validarse
durante la importación.

No utilizar identificadores del documento original como identificadores
del nuevo documento importado.

### 12.2. Presentación

El HTML exportado deberá proporcionar:

- Tipografía legible.
- Espaciado consistente.
- Ancho de lectura adecuado.
- Imágenes responsivas.
- Tablas adaptables.
- Encabezados semánticos.
- Compatibilidad con impresión.
- Apariencia profesional.

El documento deberá conservar su identidad visual sin depender del
tema activo de la aplicación.

### 12.3. Privacidad

Informar al usuario de que los documentos exportados son archivos
independientes.

Una vez exportado un documento, los controles de autenticación de
Documovia no protegerán automáticamente ese archivo.

No prometer revocación de acceso sobre archivos HTML o PDF que ya
hayan sido descargados o compartidos.

## 13. Importación HTML

Permitir importar documentos HTML previamente exportados por Documovia.

### 13.1. Reconstrucción del documento

El proceso deberá:

- Identificar el contenido documental.
- Recuperar encabezados.
- Recuperar párrafos.
- Recuperar tablas.
- Recuperar imágenes.
- Recuperar firmas.
- Recuperar estilos compatibles.
- Eliminar estilos externos de presentación.
- Eliminar estructuras innecesarias.
- Eliminar elementos administrativos.
- Eliminar scripts.
- Reconstruir el contenido editable.

El objetivo es conservar la información durante el ciclo:

Creación -> Exportación HTML -> Importación HTML -> Edición -> Exportación.

### 13.2. Seguridad de importación

Considerar todo archivo importado como contenido no confiable.

Incluso cuando incluya metadatos que indiquen que fue generado
por Documovia.

Implementar:

- Sanitización mediante listas de elementos permitidos.
- Validación de atributos.
- Validación de estilos CSS.
- Validación de protocolos de URLs.
- Prevención de XSS.
- Prevención de recursos externos no autorizados.
- Prevención de ejecución de JavaScript.
- Límites de tamaño.
- Límites de complejidad documental.
- Validación de recursos embebidos.
- Protección contra consumo excesivo de memoria.

No ejecutar scripts contenidos en documentos importados.

No insertar HTML sin sanitizar directamente en el DOM.

No confiar en identificadores, propietarios, permisos ni metadatos
de seguridad procedentes del archivo importado.

### 13.3. Creación de documentos importados

Cada documento importado deberá:

- Recibir un nuevo UUID.
- Asociarse al usuario autenticado.
- Recibir sus propios permisos.
- Recibir nuevas fechas de creación y modificación.
- Ser independiente del documento original.

No sobrescribir documentos existentes automáticamente.

### 13.4. HTML de terceros

Evaluar la importación de archivos HTML generados por terceros.

Si se implementa, definir:

- Elementos compatibles.
- Estilos compatibles.
- Limitaciones.
- Tratamiento de formatos desconocidos.
- Posibles pérdidas de información.

Informar al usuario cuando existan elementos que no puedan
reconstruirse correctamente.

## 14. Exportación PDF

Permitir exportar documentos PDF desde el administrador.

Los PDF deberán conservar, con la mayor fidelidad técnicamente posible:

- Tipografías.
- Tamaños de texto.
- Colores.
- Encabezados.
- Párrafos.
- Imágenes.
- Firmas.
- Tablas.
- Alineaciones.
- Espaciados.
- Estilos.

Contemplar:

- Formato A4.
- Formato Carta.
- Márgenes.
- Saltos de página.
- Prevención de cortes incorrectos.
- Texto seleccionable.
- Texto buscable.
- Calidad de impresión.

Evaluar:

- Playwright.
- Chromium headless.
- Puppeteer.
- Bibliotecas especializadas.
- Otras alternativas justificadas.

Evaluar el consumo de memoria y los costos operativos del
mecanismo seleccionado.

Evitar convertir todo el documento en una única imagen.

Diferenciar entre:

- Renderizado HTML responsivo.
- Renderizado PDF paginado.

No prometer equivalencia visual absoluta cuando los formatos
tengan limitaciones de presentación diferentes.

### 14.1. Seguridad del generador PDF

- No ejecutar scripts procedentes del documento.
- Evitar solicitudes de red no autorizadas.
- Evitar acceso arbitrario a archivos del servidor.
- Prevenir SSRF.
- Aplicar límites de tiempo.
- Aplicar límites de memoria y concurrencia.
- Gestionar archivos temporales de forma segura.
- Eliminar recursos temporales cuando finalice la operación.

La importación de archivos PDF queda fuera del alcance inicial.

## 15. Visualizador de documentos

El visualizador deberá ofrecer una experiencia de lectura
completamente libre de distracciones.

### 15.1. Interfaz

No incluir:

- Barras de herramientas.
- Menús administrativos.
- Paneles laterales.
- Controles de edición.
- Elementos visuales innecesarios.

El único control visible de navegación deberá ser una flecha de
regreso discreta, elegante, accesible y permanentemente disponible.

La flecha deberá permitir regresar al administrador de documentos.

### 15.2. Renderizado

- Diseño responsivo.
- Tipografía optimizada para lectura.
- Ancho de lectura adecuado.
- Adaptación a pantallas pequeñas.
- Imágenes responsivas.
- Tablas adaptables.
- Contenido semántico.
- Navegación mediante teclado.
- Compatibilidad con lectores de pantalla.

Evitar el desplazamiento horizontal general del documento.

Cuando una tabla u otro componente necesite desplazamiento
horizontal, limitarlo al componente correspondiente.

### 15.3. Consistencia visual

El editor, el visualizador y los exportadores deberán compartir
criterios de renderizado.

Evitar duplicar innecesariamente reglas de presentación.

El contenido mostrado deberá estar correctamente sanitizado.

No utilizar directamente contenido HTML no confiable.

## 16. Diseño UI/UX

Documovia deberá contar con una identidad visual propia.

No deberá parecer una plantilla administrativa genérica ni un
proyecto de demostración superficial.

### 16.1. Principios de diseño

- Mobile First.
- Responsive Design.
- Minimalismo.
- Jerarquía visual clara.
- Espacios en blanco adecuados.
- Tipografías legibles.
- Iconografía consistente.
- Componentes reutilizables.
- Animaciones discretas.
- Estados de carga.
- Estados vacíos.
- Mensajes de error comprensibles.
- Confirmaciones para acciones destructivas.
- Navegación intuitiva.
- Consistencia visual.

### 16.2. Accesibilidad

Establecer WCAG 2.2 AA como objetivo de accesibilidad.

Contemplar:

- Navegación mediante teclado.
- Indicadores de foco.
- Contraste suficiente.
- Etiquetas accesibles.
- HTML semántico.
- Compatibilidad con lectores de pantalla.
- Preferencias de movimiento reducido.
- Tamaños adecuados de objetivos táctiles.
- Mensajes de estado accesibles.

### 16.3. Temas visuales

Implementar:

- Modo claro.
- Modo oscuro.
- Modo automático según el sistema operativo.

Conservar la preferencia entre sesiones.

Separar el tema de la aplicación de los estilos propios del
documento.

Cambiar al modo oscuro no deberá modificar permanentemente
el contenido ni alterar inesperadamente su exportación.

### 16.4. Sistema de diseño

Definir componentes y convenciones visuales reutilizables.

Evaluar design tokens para:

- Colores.
- Tipografía.
- Espaciado.
- Bordes.
- Radios.
- Sombras.
- Estados interactivos.

Evitar valores visuales duplicados innecesariamente.

### 16.5. Paleta de colores corporativos

Utilizar como referencia inicial:

- Azul principal: #2563EB.
- Turquesa secundario: #14B8A6.
- Azul oscuro: #0F172A.
- Blanco suave: #F8FAFC.

Centralizar los colores mediante design tokens o variables CSS.

Adaptar las variantes de color según los requisitos de
accesibilidad, contraste y temas visuales.

No modificar permanentemente la identidad corporativa
sin autorización del propietario.

## 17. Progressive Web App

Documovia deberá funcionar como una PWA instalable en dispositivos
compatibles.

Contemplar:

- Web App Manifest.
- Service Worker.
- Iconos.
- Metadatos.
- Instalación.
- Estrategias de caché.
- Gestión de actualizaciones.
- Compatibilidad móvil.
- Compatibilidad con computadores.
- Comportamiento ante pérdidas de conexión.

### 17.1. Funcionamiento offline

Evaluar la viabilidad de:

- Creación de documentos sin conexión.
- Edición sin conexión.
- Visualización sin conexión.
- Guardado local.
- Sincronización posterior.
- Recuperación de cambios.
- Resolución de conflictos.

Evaluar IndexedDB u otras tecnologías apropiadas.

Diferenciar claramente:

- SQLite como persistencia del servidor.
- IndexedDB como posible persistencia local del navegador.

La instalación de una PWA no implica automáticamente que todas
sus funcionalidades puedan utilizarse sin conexión.

Si la sincronización offline introduce complejidad excesiva,
reservarla para una fase posterior.

### 17.2. Privacidad de la caché

- No almacenar indiscriminadamente documentos privados.
- No utilizar cachés compartidas para datos de usuarios.
- Aislar los datos locales por cuenta.
- Gestionar cambios de usuario.
- Gestionar cierre de sesión.
- Eliminar datos privados locales cuando corresponda.
- No presentar el almacenamiento local como inherentemente seguro.

Definir claramente las garantías y limitaciones del modo offline.

## 18. Seguridad general

Aplicar seguridad desde el diseño.

Utilizar las recomendaciones vigentes de OWASP como referencia.

Contemplar:

- Cross-Site Scripting (XSS).
- Cross-Site Request Forgery (CSRF).
- SQL Injection.
- Broken Access Control.
- IDOR.
- SSRF.
- Path Traversal.
- Content Security Policy.
- Session Fixation.
- Fuerza bruta.
- Exposición de información sensible.
- Dependencias vulnerables.
- Archivos maliciosos.
- Consumo excesivo de recursos.
- Configuraciones inseguras.

### 18.1. Reglas obligatorias

- Validar entradas en el servidor.
- Utilizar consultas parametrizadas.
- Sanitizar contenido HTML.
- Aplicar autorización por recurso.
- Utilizar HTTPS en producción.
- Aplicar encabezados de seguridad.
- Configurar CORS únicamente cuando sea necesario.
- Implementar límites de tamaño.
- Implementar rate limiting.
- Evitar exposición de stack traces en producción.
- No almacenar secretos en el repositorio.
- No registrar contenido privado innecesariamente.
- No confiar en datos enviados por el cliente.
- Mantener dependencias actualizadas.
- Aplicar el principio de mínimo privilegio.

### 18.2. Protección de documentos

No permitir acceso directo a recursos privados mediante rutas
estáticas públicas sin autorización.

Aplicar controles de acceso a:

- Documentos.
- Imágenes.
- Firmas.
- Miniaturas.
- Exportaciones almacenadas.
- Archivos temporales.
- Recursos asociados.

La posesión de un UUID no constituye autorización.

### 18.3. Secretos y configuración

- Utilizar variables de entorno.
- Proporcionar un archivo .env.example.
- Excluir archivos .env reales del repositorio.
- Validar configuraciones al iniciar la aplicación.
- No utilizar credenciales reales en pruebas.
- No incluir secretos en documentación o ejemplos.
- No incluir secretos en imágenes Docker.

### 18.4. Copias de seguridad

Definir mecanismos de:

- Backup de SQLite.
- Backup de recursos gráficos.
- Restauración.
- Verificación de integridad.
- Recuperación ante fallos.

Utilizar mecanismos de copia consistentes con SQLite y su
configuración de journal.

No considerar una copia arbitraria de una base de datos activa
como una estrategia de backup necesariamente segura.

Documentar el procedimiento de restauración.

## 19. Preparación para una futura plataforma SaaS

La primera versión será completamente gratuita.

No implementar pagos ni suscripciones en el MVP salvo aprobación
explícita.

La arquitectura deberá facilitar la futura incorporación de:

- Planes gratuitos.
- Planes premium.
- Suscripciones.
- Pasarelas de pago.
- Límites de almacenamiento.
- Límites de documentos.
- Cuotas de exportación.
- Funcionalidades según el plan.
- Almacenamiento remoto.
- Compartición mediante enlaces.
- Colaboración entre usuarios.
- Historial de versiones.
- Administración de cuentas.
- Escalabilidad horizontal.

No implementar infraestructura empresarial innecesaria para
funcionalidades que todavía no existen.

### 19.1. Compartición futura

Si posteriormente se implementa compartición mediante enlaces:

- No utilizar únicamente el UUID del documento como credencial.
- Utilizar tokens independientes y seguros.
- Permitir revocar enlaces.
- Evaluar fechas de expiración.
- Evaluar permisos de lectura y edición.
- Mantener los documentos privados por defecto.

Esta funcionalidad queda fuera del alcance inicial salvo aprobación.

## 20. Estándares de desarrollo

Todo el desarrollo deberá utilizar tecnologías y estándares modernos.

### 20.1. JavaScript y TypeScript

- No utilizar var.
- Utilizar const por defecto.
- Utilizar let únicamente cuando sea necesario reasignar valores.
- Utilizar módulos ES.
- Utilizar async/await cuando corresponda.
- Utilizar template literals cuando mejoren la legibilidad.
- Evitar concatenaciones innecesarias.
- Utilizar destructuración cuando aporte claridad.
- Utilizar optional chaining correctamente.
- Utilizar nullish coalescing correctamente.
- Evitar APIs obsoletas.
- Evitar dependencias abandonadas.
- Evitar el uso injustificado de any.
- Utilizar TypeScript en modo estricto.
- Utilizar unknown cuando corresponda.
- Validar datos procedentes de fuentes externas.
- Evitar conversiones de tipos inseguras.
- Evitar mutaciones innecesarias.

No utilizar sintaxis moderna únicamente por razones estéticas.

Priorizar claridad, seguridad y mantenibilidad.

### 20.2. Principios de ingeniería

Aplicar cuando corresponda:

- SOLID.
- DRY.
- KISS.
- YAGNI.
- Separación de responsabilidades.
- Composición sobre herencia.
- Bajo acoplamiento.
- Alta cohesión.

### 20.3. Convenciones

- Utilizar nombres descriptivos.
- Utilizar inglés en el código fuente.
- Mantener convenciones consistentes.
- Evitar funciones excesivamente extensas.
- Evitar responsabilidades múltiples.
- Evitar código muerto.
- Evitar duplicación innecesaria.
- Evitar valores mágicos.
- Evitar abstracciones prematuras.
- Comentar decisiones no evidentes.
- No comentar código cuyo funcionamiento sea evidente.
- Eliminar logs de depuración innecesarios.

### 20.4. Herramientas

Configurar herramientas apropiadas para:

- Linting.
- Formateo.
- Análisis estático.
- Verificación de tipos.
- Pruebas.
- Compilación.
- Auditoría de dependencias.

Mantener un único gestor de paquetes y su correspondiente lockfile.

No cambiar el gestor de paquetes sin justificación y aprobación.

## 21. Metodología multiagente con OpenCode

El desarrollo deberá realizarse mediante OpenCode y una metodología
multiagente coordinada.

Es obligatorio establecer un agente principal orquestador.

Antes de configurar los agentes, consultar la documentación oficial
vigente de OpenCode.

No inventar propiedades, configuraciones, herramientas, permisos
ni capacidades que OpenCode no soporte.

### 21.1. Agente orquestador

El agente orquestador será responsable de:

- Comprender la visión del producto.
- Mantener el contexto general.
- Analizar requisitos.
- Dividir el proyecto en fases.
- Dividir las fases en tareas.
- Definir dependencias.
- Asignar responsabilidades.
- Coordinar agentes especializados.
- Coordinar tareas paralelas.
- Evitar conflictos.
- Revisar decisiones arquitectónicas.
- Validar resultados.
- Gestionar bloqueos.
- Coordinar integración.
- Mantener actualizado el progreso.
- Verificar criterios de aceptación.
- Garantizar estabilidad de main.

El orquestador deberá solicitar aprobación antes de:

- Cambiar decisiones arquitectónicas aprobadas.
- Cambiar el stack tecnológico.
- Incorporar servicios de pago.
- Introducir dependencias con restricciones comerciales relevantes.
- Realizar operaciones destructivas.
- Publicar código en repositorios remotos.
- Modificar significativamente el alcance.

### 21.2. Agentes especializados

Definir agentes o responsabilidades especializadas para:

#### Architecture Agent

- Arquitectura de software.
- Selección tecnológica.
- Decisiones arquitectónicas.
- Patrones de diseño.
- Evaluación de riesgos.
- Pruebas de concepto.

#### Backend Agent

- Lógica de negocio.
- Servicios.
- API.
- Validación.
- Autorización.
- Manejo de errores.

#### Frontend Agent

- Interfaces.
- Componentes.
- Navegación.
- Estado de la aplicación.
- Integración con servicios.
- Diseño responsivo.

#### UI/UX Agent

- Sistema de diseño.
- Accesibilidad.
- Usabilidad.
- Experiencia móvil.
- Consistencia visual.
- Temas claro y oscuro.

#### Editor Agent

- Selección del editor.
- Integración.
- Extensiones.
- Formatos.
- Tablas.
- Imágenes.
- Firmas.
- Guardado automático.

#### Document Agent

- Representación documental.
- Renderizado.
- Importación HTML.
- Exportación HTML.
- Exportación PDF.
- Fidelidad visual.
- Versionamiento del formato.

#### Database Agent

- Modelo de datos.
- Migraciones.
- UUID.
- Índices.
- Integridad referencial.
- Transacciones.
- Persistencia.
- Optimización.

#### Security Agent

- Autenticación.
- Autorización.
- Auditoría.
- Validación.
- Sanitización.
- Seguridad de archivos.
- Protección de recursos privados.
- Evaluación de dependencias.

#### PWA Agent

- Service Worker.
- Web App Manifest.
- Instalación.
- Caché.
- Funcionamiento offline.
- Sincronización cuando corresponda.

#### QA Agent

- Pruebas unitarias.
- Pruebas de integración.
- Pruebas End-to-End.
- Pruebas de regresión.
- Criterios de aceptación.
- Verificación funcional.

#### Code Review Agent

- Calidad del código.
- Mantenibilidad.
- Revisión arquitectónica.
- Revisión de cambios.
- Detección de errores.
- Cumplimiento de estándares.

#### DevOps Agent

- Entornos.
- Docker.
- Integración continua.
- Configuración.
- Despliegue.
- Persistencia.
- Backups.
- Seguridad operativa.

#### Documentation Agent

- README.
- Documentación técnica.
- Diagramas.
- ADR.
- Guías de instalación.
- Guías de despliegue.
- Documentación del formato documental.
- Presentación profesional del repositorio.

### 21.3. Uso responsable de agentes

No ejecutar todos los agentes simultáneamente por defecto.

La cantidad de agentes deberá responder a las necesidades reales
de cada fase.

No crear agentes redundantes.

No utilizar múltiples agentes para repetir innecesariamente
la misma investigación.

El agente orquestador podrá combinar responsabilidades cuando
una tarea no justifique agentes independientes.

### 21.4. Asignación de tareas

Cada tarea deberá incluir:

- Identificador.
- Objetivo.
- Contexto.
- Requisitos.
- Dependencias.
- Alcance.
- Archivos o módulos afectados.
- Restricciones.
- Criterios de aceptación.
- Pruebas requeridas.
- Entregables esperados.

No delegar tareas ambiguas o sin criterios de aceptación.

### 21.5. Flujo de trabajo

1. Analizar la tarea.
2. Revisar el estado del repositorio.
3. Consultar documentación existente.
4. Identificar dependencias.
5. Definir el alcance.
6. Asignar el agente responsable.
7. Implementar los cambios.
8. Ejecutar las validaciones.
9. Revisar seguridad y calidad.
10. Corregir problemas detectados.
11. Actualizar documentación.
12. Realizar el commit.
13. Informar resultados al orquestador.
14. Integrar los cambios cuando corresponda.

### 21.6. Trabajo paralelo

Permitir trabajo paralelo únicamente cuando sea seguro.

Evitar que varios agentes modifiquen simultáneamente:

- Los mismos archivos.
- El mismo esquema de base de datos.
- La misma configuración global.
- Las mismas dependencias.
- Los mismos componentes críticos.

Utilizar ramas independientes o Git worktrees cuando corresponda.

El orquestador deberá gestionar la integración.

No permitir que un agente sobrescriba cambios de otro agente
sin coordinación.

### 21.7. Configuración de OpenCode

Generar los archivos de configuración e instrucciones necesarios
según las capacidades reales de OpenCode.

Utilizar AGENTS.md como documento principal de instrucciones
permanentes del proyecto.

Evaluar instrucciones adicionales específicas por módulo cuando
sean compatibles con la herramienta.

Mantener la configuración de agentes versionada en el repositorio.

No incluir credenciales ni configuraciones privadas.

## 22. Control de versiones con Git

El proyecto partirá de un repositorio cuya rama principal será main.

Antes de realizar cambios:

- Verificar el estado del repositorio.
- Revisar los cambios existentes.
- Revisar la rama activa.
- Identificar trabajo pendiente.
- Respetar cambios realizados por el propietario.
- Respetar cambios de otros agentes.

No sobrescribir trabajo existente.

### 22.1. Commits obligatorios

Cada agente deberá realizar un commit al finalizar una tarea
funcional que haya generado cambios versionables.

Los commits deberán:

- Ser pequeños.
- Ser atómicos.
- Tener un propósito claro.
- Utilizar inglés.
- Seguir Conventional Commits.
- Ser descriptivos.
- Corresponder a cambios verificables.
- Evitar agrupar tareas independientes.
- Excluir archivos temporales.
- Excluir credenciales.
- Excluir código generado innecesariamente.

No realizar commits vacíos únicamente para registrar actividad.

No realizar commits de tareas incompletas como si estuvieran
terminadas.

Si una tarea requiere varios commits coherentes, dividirla
cuando resulte apropiado.

### 22.2. Ejemplos de commits

- feat(auth): add Google authentication
- feat(auth): add Microsoft authentication
- feat(documents): use UUID for public identifiers
- feat(documents): add document grid view
- feat(editor): implement handwritten signatures
- feat(export): generate standalone HTML
- feat(export): add PDF generation
- feat(import): reconstruct document content
- fix(import): sanitize imported HTML
- fix(auth): enforce document ownership
- test(editor): validate document serialization
- test(security): prevent unauthorized document access
- refactor(storage): abstract file persistence
- docs: update architecture overview
- chore: configure linting and formatting
- ci: add automated validation workflow

### 22.3. Ramas

Mantener main estable.

Evaluar ramas como:

- feat/document-editor
- feat/document-export
- feat/user-authentication
- fix/document-authorization
- refactor/storage-provider
- docs/architecture

Las ramas deberán corresponder a tareas o funcionalidades
claramente delimitadas.

### 22.4. Operaciones prohibidas sin autorización

- Force push.
- Reset destructivo.
- Eliminación de cambios ajenos.
- Eliminación de ramas con trabajo pendiente.
- Reescritura de historial compartido.
- Eliminación de archivos no relacionados con la tarea.
- Publicación en repositorios remotos.
- Modificación de configuraciones globales de Git.

No utilizar git add . indiscriminadamente.

Revisar los archivos modificados antes de preparar un commit.

No incluir cambios ajenos a la tarea asignada.

## 23. Pruebas automatizadas

Implementar una estrategia de pruebas proporcional a la
complejidad del proyecto.

Contemplar:

- Pruebas unitarias.
- Pruebas de integración.
- Pruebas End-to-End.
- Pruebas de autenticación.
- Pruebas de autorización.
- Pruebas de persistencia.
- Pruebas de seguridad.
- Pruebas de accesibilidad.
- Pruebas de diseño responsivo.
- Pruebas de regresión visual cuando aporten valor.

### 23.1. Escenarios críticos

Verificar que:

- Un usuario no pueda acceder a documentos de otro usuario.
- Un UUID válido no permita omitir la autorización.
- Los documentos importados reciban un nuevo UUID.
- Los identificadores públicos no sean consecutivos.
- Los recursos gráficos privados estén protegidos.
- Los documentos puedan guardarse correctamente.
- El guardado automático no provoque pérdida de información.
- Los documentos HTML exportados funcionen sin Internet.
- Los HTML exportados no dependan de Documovia.
- Los documentos puedan importarse nuevamente.
- Las firmas se conserven durante la exportación e importación.
- Las imágenes se conserven correctamente.
- Los documentos maliciosos no ejecuten scripts.
- Los archivos importados no puedan acceder a recursos privados.
- Los PDF mantengan una fidelidad visual razonable.
- Los documentos se adapten a pantallas pequeñas.
- El cambio de tema no modifique el contenido original.
- El cierre de sesión gestione adecuadamente los datos privados.
- Las migraciones funcionen correctamente.
- Los backups puedan restaurarse.

### 23.2. Validaciones

Antes de integrar una tarea, ejecutar las validaciones aplicables:

- Lint.
- Format check.
- Type check.
- Unit tests.
- Integration tests.
- End-to-End tests.
- Build.

No declarar que una prueba fue superada si no se ejecutó.

Si una prueba no puede ejecutarse, documentar el motivo.

No ocultar errores ni desactivar validaciones para conseguir
una compilación aparentemente exitosa.

## 24. Definición de tarea terminada

Una tarea se considerará terminada únicamente cuando:

- Cumpla sus requisitos.
- Cumpla sus criterios de aceptación.
- El código sea funcional.
- El código sea mantenible.
- No introduzca vulnerabilidades conocidas sin gestionar.
- No introduzca errores de compilación.
- Supere las validaciones correspondientes.
- Incluya las pruebas necesarias.
- Incluya documentación cuando corresponda.
- No contenga secretos.
- No contenga código de depuración innecesario.
- No introduzca dependencias injustificadas.
- Haya sido revisada según su nivel de riesgo.
- Haya generado un commit coherente cuando existan cambios.
- El orquestador haya recibido el resultado.

No utilizar datos simulados como sustituto silencioso de una
funcionalidad real.

Si se utiliza un mock, deberá estar claramente identificado
y limitado al contexto correspondiente.

## 25. Documentación del proyecto

Mantener documentación profesional y actualizada.

### 25.1. Archivos principales

- README.md
- AGENTS.md
- CONTRIBUTING.md
- SECURITY.md
- CHANGELOG.md
- LICENSE
- .env.example
- .gitignore

La licencia deberá seleccionarse después de evaluar:

- Compatibilidad con las dependencias.
- Publicación del código.
- Distribución.
- Autoalojamiento.
- Comercialización futura.
- Objetivos del propietario del proyecto.

No seleccionar una licencia definitiva sin aprobación.

Un repositorio público no implica automáticamente que el software
sea de código abierto.

### 25.2. Documentación técnica

Mantener una estructura similar a:

    docs/
      architecture/
      decisions/
      database/
      security/
      development/
      deployment/
      specifications/
      planning/
      testing/

La estructura podrá ajustarse según la arquitectura aprobada.

Documentar:

- Arquitectura.
- Modelo de datos.
- Diagramas.
- Autenticación.
- Autorización.
- Almacenamiento.
- Formato documental.
- Importación HTML.
- Exportación HTML.
- Exportación PDF.
- Estrategia PWA.
- Seguridad.
- Instalación.
- Desarrollo local.
- Despliegue.
- Backups.
- Restauración.
- Pruebas.

### 25.3. Architecture Decision Records

Registrar las decisiones arquitectónicas relevantes mediante ADR.

Cada ADR deberá incluir:

- Título.
- Fecha.
- Estado.
- Contexto.
- Problema.
- Alternativas.
- Decisión.
- Justificación.
- Consecuencias.
- Riesgos.
- Referencias cuando corresponda.

No modificar silenciosamente decisiones aprobadas.

Registrar las decisiones que sustituyan ADR anteriores.

### 25.4. README

El README deberá explicar:

- Qué es Documovia.
- Qué problema resuelve.
- Su propuesta de valor.
- Sus funcionalidades.
- Stack tecnológico.
- Arquitectura general.
- Requisitos de instalación.
- Desarrollo local.
- Configuración.
- Pruebas.
- Despliegue.
- Roadmap.
- Licencia.
- Contribuciones.

No afirmar que existen funcionalidades que todavía no han sido
implementadas.

Diferenciar claramente funcionalidades disponibles y planificadas.

## 26. DevOps e infraestructura

Evaluar Docker y Docker Compose para facilitar:

- Desarrollo local.
- Instalación.
- Pruebas.
- Despliegue.
- Autoalojamiento.

### 26.1. Contenedores

Cuando se utilicen contenedores:

- Utilizar imágenes base mantenidas.
- Evitar ejecutar procesos como root cuando sea posible.
- Utilizar builds multietapa cuando aporten valor.
- Reducir dependencias de producción.
- Evitar secretos dentro de imágenes.
- Configurar health checks.
- Configurar persistencia.
- Documentar puertos.
- Gestionar correctamente señales de terminación.
- Evitar privilegios innecesarios.

### 26.2. Persistencia

Garantizar que:

- SQLite se almacene en un volumen persistente.
- Los recursos gráficos no se pierdan al reiniciar contenedores.
- Los backups incluyan los recursos necesarios.
- Las migraciones se ejecuten de manera controlada.
- Los permisos de archivos sean apropiados.

No asumir que múltiples instancias pueden escribir de manera
segura sobre cualquier sistema de archivos compartido.

Evaluar las limitaciones de SQLite antes de escalar horizontalmente.

### 26.3. Integración continua

Configurar un pipeline de integración continua que ejecute:

- Instalación reproducible de dependencias.
- Linting.
- Verificación de formato.
- Verificación de tipos.
- Pruebas.
- Compilación.
- Auditorías de dependencias cuando corresponda.

No publicar automáticamente artefactos o desplegar a producción
sin una estrategia previamente aprobada.

### 26.4. Observabilidad

Implementar mecanismos proporcionados al alcance del proyecto:

- Logs estructurados.
- Manejo centralizado de errores.
- Health checks.
- Identificadores de correlación cuando aporten valor.
- Diagnóstico de fallos.
- Monitoreo básico cuando corresponda.

No registrar contenido privado de documentos, firmas, contraseñas,
tokens o información sensible innecesariamente.

## 27. Internacionalización

Preparar la aplicación para una futura internacionalización.

El idioma inicial de la interfaz será español, salvo decisión
posterior del propietario.

Evaluar la incorporación de inglés.

Evitar acoplar innecesariamente los textos de interfaz a la
lógica de negocio.

Contemplar:

- Traducciones.
- Formatos de fecha.
- Formatos numéricos.
- Zonas horarias.
- Mensajes de validación.
- Mensajes de error.
- Etiquetas accesibles.

No traducir nombres técnicos del código fuente.

El contenido creado por el usuario deberá conservar su idioma
original.

## 28. Fases de desarrollo

Organizar el proyecto en fases incrementales.

### Fase 0 — Investigación y planificación

- Analizar requisitos.
- Identificar riesgos.
- Comparar frameworks.
- Evaluar editores.
- Evaluar licencias.
- Evaluar autenticación.
- Evaluar almacenamiento.
- Evaluar UUID y persistencia.
- Evaluar importación HTML.
- Evaluar exportación HTML.
- Evaluar generación PDF.
- Evaluar capacidades PWA.
- Realizar pruebas de concepto de alto riesgo.
- Definir arquitectura.
- Definir modelo de datos.
- Definir alcance del MVP.
- Configurar metodología multiagente.
- Elaborar roadmap.

### Fase 1 — Fundamentos

- Inicializar proyecto.
- Configurar herramientas.
- Configurar arquitectura.
- Configurar base de datos.
- Implementar migraciones.
- Implementar UUID.
- Implementar autenticación.
- Implementar autorización.
- Configurar seguridad.
- Configurar sistema de diseño.
- Configurar integración continua.

### Fase 2 — Administrador de documentos

- Crear documentos.
- Listar documentos.
- Renombrar documentos.
- Duplicar documentos.
- Eliminar documentos.
- Implementar vista de tabla.
- Implementar vista de cuadrícula.
- Implementar miniaturas.
- Implementar búsqueda.
- Implementar ordenamiento.
- Validar propiedad de documentos.

### Fase 3 — Editor enriquecido

- Integrar editor.
- Implementar formatos de texto.
- Implementar encabezados.
- Implementar tablas.
- Implementar imágenes.
- Implementar firmas manuscritas.
- Implementar guardado manual.
- Implementar guardado automático.
- Adaptar experiencia móvil.

### Fase 4 — Importación y exportación

- Definir formato documental versionado.
- Implementar exportación HTML autónoma.
- Implementar importación HTML.
- Implementar sanitización.
- Gestionar recursos gráficos.
- Implementar exportación PDF.
- Validar fidelidad visual.
- Validar ciclos de importación y exportación.

### Fase 5 — Visualizador y PWA

- Implementar visualizador.
- Implementar navegación de regreso.
- Optimizar diseño responsivo.
- Implementar temas.
- Configurar PWA.
- Configurar estrategias de caché.
- Implementar alcance offline aprobado.

### Fase 6 — Calidad y publicación

- Ejecutar pruebas integrales.
- Realizar auditoría de seguridad.
- Optimizar rendimiento.
- Revisar accesibilidad.
- Revisar código.
- Completar documentación.
- Validar backups.
- Preparar despliegue.
- Preparar repositorio público.

## 29. Alcance inicial del MVP

El MVP deberá incluir:

- Autenticación.
- Gestión privada de documentos.
- Identificadores públicos UUID.
- Autorización basada en propiedad.
- Vista de tabla.
- Vista de cuadrícula.
- Miniaturas.
- Editor enriquecido.
- Encabezados H1 a H6.
- Tablas.
- Imágenes.
- Firmas manuscritas.
- Guardado manual.
- Guardado automático.
- Visualizador responsivo.
- Exportación HTML autónoma.
- Importación HTML.
- Exportación PDF.
- Modo claro.
- Modo oscuro.
- PWA instalable.
- Pruebas automatizadas.
- Documentación.
- Configuración de despliegue.

La edición offline completa deberá incluirse únicamente si
su viabilidad y alcance son aprobados.

## 30. Funcionalidades fuera del alcance inicial

No implementar sin aprobación:

- Pasarelas de pago.
- Suscripciones.
- Planes premium.
- Colaboración en tiempo real.
- Edición simultánea multiusuario.
- Compartición pública mediante enlaces.
- Firma digital criptográfica.
- Certificación de identidad.
- Importación de PDF.
- Importación de DOCX.
- Exportación DOCX.
- Aplicaciones móviles nativas.
- Aplicaciones de escritorio nativas.
- Inteligencia artificial generativa.
- Microservicios.
- Infraestructura empresarial innecesaria.

Preparar la arquitectura para su posible incorporación cuando
resulte razonable.

## 31. Gestión del progreso

Mantener un registro persistente y versionado del estado del proyecto.

Evaluar archivos como:

    docs/planning/ROADMAP.md
    docs/planning/TASKS.md
    docs/planning/STATUS.md

Evitar mantener información duplicada o contradictoria.

El registro deberá permitir identificar:

- Fase actual.
- Tareas pendientes.
- Tareas en progreso.
- Tareas terminadas.
- Dependencias.
- Bloqueos.
- Agente responsable.
- Decisiones pendientes.
- Riesgos.
- Criterios de aceptación.
- Commits relacionados cuando corresponda.

Actualizar el progreso al finalizar cada tarea relevante.

No depender exclusivamente de la memoria de una conversación
o sesión de OpenCode.

## 32. Gestión de errores y bloqueos

Cuando un agente encuentre un problema:

1. Identificar la causa.
2. Revisar documentación oficial.
3. Revisar decisiones arquitectónicas.
4. Evaluar alternativas.
5. Aplicar una solución dentro del alcance autorizado.
6. Ejecutar las validaciones.
7. Documentar la decisión cuando corresponda.
8. Informar al orquestador.

Si no existe una solución suficientemente fundamentada:

- Informar el bloqueo.
- Explicar las alternativas.
- Identificar los riesgos.
- Solicitar una decisión cuando sea necesaria.

No ocultar errores.

No inventar resultados.

No sustituir una funcionalidad por una simulación sin informar.

No realizar cambios arquitectónicos importantes únicamente
para evitar resolver un error puntual.

## 33. Comunicación y entregables de los agentes

Al finalizar una tarea, informar al orquestador:

- Objetivo de la tarea.
- Cambios realizados.
- Archivos relevantes.
- Decisiones técnicas.
- Pruebas ejecutadas.
- Resultado de las pruebas.
- Riesgos detectados.
- Limitaciones.
- Trabajo pendiente.
- Hash del commit cuando exista.

Mantener los informes breves, claros y verificables.

No repetir información innecesaria.

Diferenciar hechos comprobados de suposiciones.

## 34. Protocolo de inicio y reanudación

Al iniciar una sesión de trabajo:

1. Leer AGENTS.md.
2. Revisar el estado de Git.
3. Revisar documentación arquitectónica.
4. Revisar ADR existentes.
5. Revisar el estado del proyecto.
6. Identificar la fase actual.
7. Identificar tareas pendientes.
8. Verificar restricciones aplicables.
9. Continuar desde el último estado verificable.

No reiniciar el proyecto ni repetir investigaciones ya aprobadas
sin una razón técnicamente justificada.

No modificar decisiones aprobadas sin evaluar sus consecuencias.

Si el proyecto ya se encuentra en desarrollo, continuar desde
la fase y tarea correspondientes.

## 35. Primera ejecución obligatoria

Esta sección se aplica únicamente cuando el proyecto todavía
no cuenta con una planificación y arquitectura aprobadas.

Antes de comenzar a implementar funcionalidades, realizar
un análisis crítico de los requisitos.

Presentar como primera entrega:

1. Resumen del proyecto.
2. Propuesta de valor.
3. Análisis de viabilidad técnica.
4. Requisitos ambiguos o incompletos.
5. Posibles contradicciones.
6. Comparación de frameworks.
7. Comparación de editores enriquecidos.
8. Evaluación de licencias.
9. Propuesta de stack tecnológico.
10. Propuesta de arquitectura.
11. Estructura inicial de directorios.
12. Modelo de base de datos.
13. Estrategia de UUID.
14. Estrategia de autenticación.
15. Estrategia de autorización.
16. Estrategia de almacenamiento.
17. Estrategia de representación documental.
18. Estrategia de exportación HTML.
19. Estrategia de importación HTML.
20. Estrategia de generación PDF.
21. Alcance de la PWA.
22. Estrategia de funcionamiento offline.
23. Riesgos técnicos.
24. Pruebas de concepto necesarias.
25. Alcance del MVP.
26. Funcionalidades posteriores.
27. Configuración propuesta de agentes OpenCode.
28. Estrategia de trabajo multiagente.
29. Roadmap.
30. Criterios de aceptación.

Utilizar documentación oficial y fuentes verificables.

Presentar las alternativas relevantes y justificar las
recomendaciones.

Identificar las decisiones que requieren aprobación.

Esperar la aprobación del propietario antes de iniciar la
implementación de funcionalidades del producto.

Una vez aprobada la planificación:

- Registrar las decisiones.
- Configurar los agentes.
- Actualizar la documentación.
- Dividir el desarrollo en tareas.
- Comenzar la implementación incremental.
- Ejecutar las pruebas correspondientes.
- Realizar commits por cada tarea completada.

No solicitar aprobación repetidamente para decisiones que ya
fueron aprobadas y documentadas.

## 36. Objetivo final

El resultado deberá ser una aplicación:

- Funcional.
- Segura.
- Privada.
- Moderna.
- Elegante.
- Responsiva.
- Accesible.
- Mantenible.
- Extensible.
- Portable.
- Profesional.
- Documentada.
- Verificable.
- Preparada para evolucionar comercialmente.

Documovia no deberá ser simplemente otro editor de documentos.

Deberá proporcionar una alternativa práctica a los documentos
de presentación rígida mediante contenido adaptable, autónomo,
portable y controlado por el usuario.

Priorizar la calidad del producto sobre la cantidad de
funcionalidades.

Priorizar la seguridad sobre la comodidad de implementación.

Priorizar la claridad sobre la complejidad innecesaria.

Priorizar decisiones fundamentadas sobre suposiciones.

Documovia — Documentos sin límites.
