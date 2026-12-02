Tienda El Ahorro - Sistema de ventas

Ejercicio práctico integrador - Diseño e Implementación de Sitios Web EET N°1 Coronel Brandsen - 7mo 5ta - Docente: Carabelli - Año lectivo 2026

Alumno/a: Bautista Gamallo

Descripción

"Tienda El Ahorro" es un comercio familiar de Coronel Brandsen que llevaba sus ventas en papel. Este sistema web básico funciona en el navegador y permite registrar productos, armar carritos de compra, calcular totales con descuentos e IVA y generar tickets de venta.

Resuelve los problemas del comercio: pérdida de información, cálculos manuales con errores, falta de registro histórico y dificultad para aplicar descuentos.

Funcionalidades implementadas
Registro de productos: nombre, precio unitario, stock disponible, categoría y descripción, con validación del formulario.
Carrito de compras: agregar productos, modificar cantidades (respetando el stock), eliminar productos y ver el total en tiempo real.
Cálculo de venta: subtotal, descuentos, IVA (21%) y total final.
Descuentos automáticos y acumulables (máximo 20%):
10% por pago al contado.
15% por compras mayores a $50.000.
5% por ser cliente frecuente.
Ticket de venta: se muestra en pantalla, es imprimible y trae fecha, hora y detalle de productos.
Control de stock: al finalizar una venta se descuenta el stock de cada producto.
Registro histórico: productos y ventas se guardan en el navegador (localStorage), así no se pierden al recargar.
Procesamiento en el servidor (PHP): la venta se envía por POST a procesar_venta.php, que valida los datos, recalcula el IVA y los totales y muestra una confirmación.
Tecnologías
Tecnología	Uso
HTML5	Estructura de la página y formularios
CSS3	Estilos y diseño responsive
JavaScript	Lógica del sistema, DOM, cálculos y validaciones
PHP	Procesamiento y validación de la venta en el servidor
XAMPP (Apache)	Servidor local para ejecutar PHP
Estructura del proyecto
ejercicio_tuapellido/
├── index.html           (Página principal)
├── styles.css           (Estilos)
├── app.js               (JavaScript principal)
├── procesar_venta.php   (Procesamiento PHP)
├── README.md            (Documentación)
└── capturas/            (Capturas de pantalla)
Instrucciones de uso
Instalación
Instalar XAMPP (incluye PHP y Apache).
Copiar la carpeta (del repositorio) dentro de C:\xampp\htdocs\.
Abrir el panel de XAMPP e iniciar Apache.
Abrir en el navegador: http://localhost/(carpeta del repositorio)/index.html

Sin XAMPP se puede abrir index.html con doble clic y todo funciona (productos, carrito, descuentos y ticket), excepto el botón que envía la venta a PHP.

Cómo registrar una venta
Registrar productos en el formulario (hay 4 productos de ejemplo precargados).
En Productos disponibles, tocar "Agregar" para sumarlos al carrito.
En el Carrito, cambiar cantidades o quitar productos.
En Descuentos y totales, elegir la forma de pago y tildar "Cliente frecuente" si corresponde. Los totales se actualizan solos.
Tocar Finalizar venta para generar el ticket.
En el ticket se puede imprimir, confirmar en el servidor (PHP) o empezar una nueva venta.
Capturas de pantalla

Reemplazar estas líneas con las capturas reales dentro de la carpeta capturas/.

Pantalla principal

Pantalla principal

Registro de productos

Registro de productos

Carrito de compras

Carrito

Totales con descuentos

Totales con descuentos

Ticket de venta

Ticket

Confirmación PHP

Confirmación PHP

Versión móvil

Versión móvil

Consola del navegador sin errores

Consola

Dificultades encontradas

que los descuentos no pasen del 20%, hacer que el carrito respete el stock, configurar XAMPP para que ande PHP, y no se messi 

Aprendizajes

a usar php y a realizar mejores interfazes visuales



Autor

Bautista Gamallo - 7mo 5ta - EET N°1 Coronel Brandsen - 2026
