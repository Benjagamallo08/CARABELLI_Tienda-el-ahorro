<?php
/*
  procesar_venta.php - Tienda El Ahorro
  Alumno/a: TU NOMBRE Y APELLIDO - 7mo 5ta - EET N°1 Coronel Brandsen

  Recibe la venta por POST desde index.html, la valida,
  recalcula los totales en el servidor y muestra una confirmación.
*/

// ============ CONSTANTES ============
define("IVA", 0.21);
define("DESC_CONTADO", 0.10);
define("DESC_MONTO", 0.15);
define("DESC_FRECUENTE", 0.05);
define("DESC_MAXIMO", 0.20);
define("MONTO_MINIMO_DESC", 50000);

// Da formato de pesos: 1234.5 -> $1.234,50
function formatearPesos($numero) {
    return "$" . number_format($numero, 2, ",", ".");
}

// ============ VARIABLES ============
$errores = [];
$items = [];
$numero = 0;
$cliente = "";
$pago = "";
$frecuente = false;
$fecha = "";
$hora = "";
$subtotal = 0;
$porcentaje = 0;
$descuento = 0;
$iva = 0;
$total = 0;
$totalCliente = 0;

// ============ RECIBIR DATOS DEL POST ============
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    $errores[] = "Esta página solo recibe ventas desde el sistema. Volvé a index.html.";
} else {
    $numero = (int) ($_POST["numero"] ?? 0);
    $cliente = trim($_POST["cliente"] ?? "");
    $pago = $_POST["pago"] ?? "";
    $frecuente = ($_POST["frecuente"] ?? "0") === "1";
    $fecha = trim($_POST["fecha"] ?? "");
    $hora = trim($_POST["hora"] ?? "");
    $totalCliente = (float) ($_POST["total"] ?? 0);
    $items = json_decode($_POST["items"] ?? "[]", true);

    // ============ VALIDAR DATOS ============
    if ($numero < 1) {
        $errores[] = "El número de ticket no es válido.";
    }
    if ($cliente === "") {
        $cliente = "Consumidor final";
    }
    if (!in_array($pago, ["contado", "tarjeta", "transferencia"])) {
        $errores[] = "La forma de pago no es válida.";
    }
    if (!is_array($items) || count($items) === 0) {
        $errores[] = "La venta no tiene productos.";
    } else {
        // Revisamos cada producto y sumamos el subtotal
        foreach ($items as $item) {
            $precio = (float) ($item["precio"] ?? 0);
            $cantidad = (int) ($item["cantidad"] ?? 0);
            if (empty($item["nombre"]) || $precio <= 0 || $cantidad < 1) {
                $errores[] = "Hay un producto con datos inválidos.";
                break;
            }
            $subtotal += $precio * $cantidad;
        }
    }
}

// ============ CALCULAR TOTALES (mismas reglas que el JavaScript) ============
if (count($errores) === 0) {
    if ($pago === "contado") {
        $porcentaje += DESC_CONTADO;
    }
    if ($subtotal > MONTO_MINIMO_DESC) {
        $porcentaje += DESC_MONTO;
    }
    if ($frecuente) {
        $porcentaje += DESC_FRECUENTE;
    }
    if ($porcentaje > DESC_MAXIMO) {
        $porcentaje = DESC_MAXIMO;
    }

    $descuento = $subtotal * $porcentaje;
    $base = $subtotal - $descuento;
    $iva = $base * IVA;
    $total = $base + $iva;
}

// Escapa texto para mostrarlo sin riesgo en HTML
function e($texto) {
    return htmlspecialchars((string) $texto, ENT_QUOTES, "UTF-8");
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Confirmación de venta - Tienda El Ahorro</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <header>
    <h1>Tienda El Ahorro</h1>
    <p>Confirmación de venta</p>
  </header>

  <main>
    <?php if (count($errores) > 0): ?>
      <section>
        <h2>No se pudo procesar la venta</h2>
        <?php foreach ($errores as $error): ?>
          <p class="alerta error"><?php echo e($error); ?></p>
        <?php endforeach; ?>
        <p><a href="index.html">Volver al sistema</a></p>
      </section>
    <?php else: ?>
      <section>
        <p class="alerta ok">Venta N° <?php echo e($numero); ?> confirmada por el servidor.</p>

        <h2>Resumen</h2>
        <p>Cliente: <?php echo e($cliente); ?></p>
        <p>Fecha: <?php echo e($fecha); ?> - Hora: <?php echo e($hora); ?></p>
        <p>Forma de pago: <?php echo e($pago); ?></p>

        <div class="tabla-scroll">
          <table>
            <thead>
              <tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr>
            </thead>
            <tbody>
              <?php foreach ($items as $item): ?>
                <tr>
                  <td><?php echo e($item["nombre"]); ?></td>
                  <td><?php echo (int) $item["cantidad"]; ?></td>
                  <td><?php echo formatearPesos((float) $item["precio"]); ?></td>
                  <td><?php echo formatearPesos($item["precio"] * $item["cantidad"]); ?></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <dl id="resumen">
          <dt>Subtotal</dt><dd><?php echo formatearPesos($subtotal); ?></dd>
          <dt>Descuento (<?php echo round($porcentaje * 100); ?>%)</dt><dd>-<?php echo formatearPesos($descuento); ?></dd>
          <dt>IVA (21%)</dt><dd><?php echo formatearPesos($iva); ?></dd>
          <dt class="total">Total final</dt><dd class="total"><?php echo formatearPesos($total); ?></dd>
        </dl>

        <?php if (abs($total - $totalCliente) > 0.01): ?>
          <p class="alerta aviso">Aviso: el total calculado por el servidor no coincide con el del navegador.</p>
        <?php else: ?>
          <p class="alerta ok">El total del servidor coincide con el del navegador.</p>
        <?php endif; ?>

        <p><a href="index.html">Volver al sistema</a></p>
      </section>
    <?php endif; ?>
  </main>

  <footer>
    <p>Desarrollado por TU NOMBRE Y APELLIDO · 7mo 5ta · EET N°1 Coronel Brandsen · 2026</p>
  </footer>
</body>
</html>
