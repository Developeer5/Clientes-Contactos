# Cómo subir el proyecto a GitHub

El repo ya está inicializado localmente (`git init` + primer commit hecho, con el
`.gitignore` aplicado — `node_modules` y `.env` **no** se suben).

## 1. Crear el repositorio vacío en GitHub
Entrá a https://github.com/new, ponele un nombre (ej. `gestion-clientes-contactos`)
y **NO** marques "Add a README" (ya tenemos uno) ni `.gitignore` (ya tenemos el nuestro).

## 2. Conectar tu carpeta local con ese repo y subir
Parado en la carpeta raíz del proyecto (donde está este archivo), corré:

```bash
git remote add origin https://github.com/TU_USUARIO/NOMBRE_DEL_REPO.git
git branch -M main
git push -u origin main
```

Te va a pedir usuario y, en vez de contraseña, un **Personal Access Token**
(GitHub ya no acepta la contraseña normal por git). Si no tenés uno:
Settings → Developer settings → Personal access tokens → Generate new token
(con permiso `repo`).

## 3. Verificar que no se subió nada sensible
Una vez subido, revisá en GitHub que **no** aparezcan las carpetas `node_modules`
ni ningún archivo `.env` (solo debe verse `.env.example`). Si accidentalmente ya
subiste un `.env` con claves reales en un commit anterior, avisame: hay que
rotar esas claves (JWT_SECRET, credenciales de Mongo) y limpiar el historial,
no alcanza con borrarlo en un commit nuevo.

## 4. Antes de mandar el link al profesor
- Confirmá que el README de la raíz explica cómo levantar backend y frontend
  (ya está escrito, revisalo).
- Opcional: agregá un topic/descripción corta al repo en GitHub.
