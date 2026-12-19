# Ejemplos verificados — aprende.alexendros.dev

La sintaxis de los ejemplos Bash, sh, Python y TypeScript se revisa en CI con
`pnpm run check:ejemplos` (`bash -n`/`sh -n`, shellcheck `-S error`, `ast` y `transpileModule`).
Este registro cubre lo que la CI no puede comprobar: **ejecutarlos** en el equipo de referencia
(GIGABYTE AERO X16 · Arch Linux, Omarchy).

Anota cada ejecución con fecha, versión de la herramienta y resultado. Repite la revisión cada
trimestre o al cambiar una versión mayor.

| Tema | Ejemplo                       | Orden a ejecutar                                                                       | Versión | Fecha | Resultado |
| ---- | ----------------------------- | -------------------------------------------------------------------------------------- | ------- | ----- | --------- |
| 1    | Units de systemd en fallo     | `systemctl --failed -o json` (si falla: `systemctl list-units --failed --output=json`) |         |       | pendiente |
| 1    | Agente en modo headless       | `claude -p … --allowedTools …`                                                         |         |       | pendiente |
| 1    | Auditar PRs abiertos          | `./auditar.sh <organización>`                                                          |         |       | pendiente |
| 3    | Modelos locales como servicio | `sudo pacman -S ollama-cuda` y `curl http://127.0.0.1:11434/api/generate …`            |         |       | pendiente |
| 3    | Tu primer servicio de usuario | `systemctl --user enable --now docs.service`                                           |         |       | pendiente |
| 3    | Receptor de webhooks          | `HOOK_SECRET=… ./hook.py` y una firma de prueba                                        |         |       | pendiente |
| 3, 7 | Units y temporizadores        | `systemd-analyze verify ~/.config/systemd/user/*.{service,timer}`                      |         |       | pendiente |
| 7    | Copia de seguridad nocturna   | `rsync --dry-run …` con el disco montado y sin montar                                  |         |       | pendiente |
| 8    | Revisión de una pull request  | `./revisar-pr.sh <número>` en un repositorio de pruebas                                |         |       | pendiente |
