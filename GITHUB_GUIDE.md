# Guía para subir cambios a GitHub

Esta guía te ayudará a mantener tu repositorio actualizado.

## 1. Subir cambios nuevos (Lo más común)
Cuando hagas cambios en el código y quieras guardarlos en GitHub, abre tu terminal y ejecuta estos tres comandos:

1. **Preparar los archivos:**
   ```bash
   git add .
   ```
2. **Crear el mensaje del cambio:**
   ```bash
   git commit -m "Escribe aquí qué cambiaste"
   ```
3. **Subir a GitHub:**
   ```bash
   git push
   ```

---

## 2. Comandos útiles
* **Ver qué archivos han cambiado:**
  ```bash
  git status
  ```
* **Ver el historial de cambios:**
  ```bash
  git log --oneline
  ```
* **Bajar cambios desde GitHub (si trabajas en otra PC):**
  ```bash
  git pull origin main
  ```

---

## 3. Si creas un proyecto nuevo desde cero
Si en el futuro creas una carpeta nueva y quieres subirla a un GitHub nuevo:
1. Crea el repositorio en GitHub.com
2. En tu carpeta local:
   ```bash
   git init
   git add .
   git commit -m "Primer commit"
   git branch -M main
   git remote add origin URL_DE_TU_REPOSITORIO
   git push -u origin main
   ```
