# CA02-DOC Document Scanner

Aplicación Expo/React Native privada para captura documental. Es cliente móvil; el inventario global la excluye de APIs Node porque no expone servidor Express propio.

## Camino rápido

```bash
npm install
npm start
```

Targets locales:

```bash
npm run android
npm run ios
npm run web
```

## Contrato público

| Área | Valor |
|---|---|
| Paquete | `ges-capture` |
| Tipo | App Expo privada |
| API HTTP propia | No aplica |
| Capacidades observadas | Cámara, audio, filesystem y composición de mail |

## Fuente de verdad

- Runtime y scripts: `package.json`
- Entrada declarada: `index.ts`

## Enlaces del ecosistema

- Inventario global: `../../../ECOSISTEMA_APIS_NODE_POSTMAN.md`
- Matriz de configuración: `../../../ECOSISTEMA_ELEMENTOS_CONFIGURACION.md`
