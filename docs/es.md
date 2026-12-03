# Sony Projector

Proyectores Sony: encender, apagar y consultar el estado por la red local

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Sony Projector** y haga clic en **Instalar**.
3. Espere a que el contenedor arranque: la integración aparece en la lista.

## Configuración

Active el control de red (PJ Talk / SDCP) en el menú del proyector y asígnele una dirección IP fija. Abra después la pestaña **Configuración** de la integración:

- **Dirección del proyector**: dirección IP o nombre de host del proyector (obligatorio).
- **Puerto SDCP**: 53484 por defecto.
- **Intervalo de actualización**: frecuencia de lectura del estado, mínimo 60 segundos.

**Probar la conexión** comprueba que el proyector responde. Todo queda en su red local: sin nube ni cuenta.

## Uso

Inicie una búsqueda en Gladys y añada el dispositivo **Sony Projector**: su interruptor **Power** enciende o apaga el proyector y sigue su estado real (arrancando cuenta como encendido).

## Escenas y paneles

- Disparadores: **Estado de energía del proyector cambiado** (filtro por el nuevo estado; variables `state` y `status`: standby, warming_up, on, cooling_down) y **Proyector inaccesible**.
- Acciones: **Encender el proyector**, **Apagar el proyector** y **Leer el estado del proyector**, que devuelven `state` y `status`.
- Widget **Proyector**: la fase actual, con botones de encender y apagar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-sony-projector/issues).
