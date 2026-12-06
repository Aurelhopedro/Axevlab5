# MicroLearning — Android APK

Este documento explica como gerar, descarregar e instalar o APK Android do MicroLearning,
e como funciona a integração Capacitor.

---

## Descarregar o APK

1. Vai a **Actions** → **Android APK Build** no repositório GitHub.
2. Clica na execução mais recente (ou na que corresponde ao commit pretendido).
3. Em **Artifacts**, clica no ficheiro `.apk` para o descarregar.
4. No dispositivo Android, activa **Instalar apps desconhecidas** nas definições.
5. Abre o APK descarregado e instala.

A app funciona **completamente offline** após a instalação — não são necessários downloads
adicionais, servidores, CDNs ou ligação à Internet.

---

## Disparar uma nova compilação

### Automática
Qualquer push para `main` despoleta o workflow automaticamente (excepto alterações a `.md`
e aos outros workflows).

### Manual
1. Vai a **Actions** → **Android APK Build**.
2. Clica em **Run workflow**.
3. (Opcional) Preenche um sufixo de versão (ex.: `beta2`).
4. Clica em **Run workflow**.

A execução demora tipicamente 15–25 minutos.

---

## Arquitectura da integração Android

```
Vite build (npm run build)
       ↓
  dist/           ← bundle web completo, sem dependências externas
       ↓
cap sync android  ← copia dist/ para android/app/src/main/assets/public/
       ↓
  android/        ← projecto Gradle gerado pelo Capacitor (não commitado)
       ↓
./gradlew assembleDebug
       ↓
  *.apk           ← disponível como artefacto do workflow
```

**Capacitor** envolve a app web numa WebView nativa Android. Como a app não tem
dependências de rede (todos os dados são TypeScript bundled, toda a geometria 3D é
procedural), o APK resultante é 100% autónomo.

### Por que Capacitor e não PWA ou Expo?

| Critério | Capacitor | PWA | Expo/React Native |
|----------|-----------|-----|-------------------|
| Suporte WebGL / Three.js | ✅ nativo | ✅ | ❌ requer ponte nativa |
| Sem reescrita de código | ✅ | ✅ | ❌ reescrita total |
| APK instalável | ✅ | ❌ | ✅ |
| Offline garantido | ✅ | parcial | ✅ |
| Complexidade de build | baixa | zero | alta |

A app usa Three.js extensivamente para geometria 3D procedural — qualquer solução que
não suporte WebGL nativo exigiria reescrever toda a camada de renderização.

---

## Requisitos para compilar localmente

Se quiseres compilar fora do CI:

```bash
# 1. Instalar dependências
npm ci

# 2. Build Vite
npm run build

# 3. Inicializar Capacitor (apenas uma vez)
npx cap add android

# 4. Sincronizar assets
npx cap sync android

# 5. Compilar APK (requer Android SDK + JDK 17)
cd android
./gradlew assembleDebug

# O APK fica em:
# android/app/build/outputs/apk/debug/app-debug.apk
```

Variáveis de ambiente necessárias:
- `ANDROID_HOME` — caminho para o Android SDK
- `JAVA_HOME` — caminho para o JDK 17

---

## Requisitos do dispositivo

| Requisito | Valor |
|-----------|-------|
| Android mínimo | 7.0 (API 24) |
| Arquitectura | ARM64, ARMv7, x86_64 |
| WebView mínima | Chrome 60+ |
| Internet | Não necessária |
| Armazenamento estimado | ~25–35 MB |

---

## Gerar uma versão de release (assinada)

O workflow actual produz um APK **debug** assinado com a keystore de debug padrão do
Android. Para publicar na Play Store ou distribuir formalmente:

1. Gera uma keystore de release:
   ```bash
   keytool -genkey -v -keystore release.keystore \
     -alias microlearning -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Adiciona os segredos ao repositório GitHub:
   - `KEYSTORE_BASE64` — keystore codificada em base64
   - `KEY_ALIAS` — alias da chave
   - `KEY_PASSWORD` — password da chave
   - `STORE_PASSWORD` — password da keystore

3. Modifica o passo de assinatura no workflow para usar `assembleRelease` e as variáveis
   de ambiente correspondentes.

---

## Funcionalidades preservadas no Android

Todas as funcionalidades originais da versão web funcionam offline no APK:

- ✅ Explorador 3D de estruturas bacterianas (17 organismos)
- ✅ Rotação, zoom e selecção de estruturas por toque
- ✅ Painel de informação: antibióticos, resistência, genómica
- ✅ Módulo de coloração de Gram (passo a passo)
- ✅ Galeria de arranjos celulares em 3D e microscopia 2D
- ✅ Chave de identificação derivada dos dados
- ✅ Teste de estruturas (quiz)
- ✅ Modo de comparação de dois organismos
- ✅ Animação do trajecto do fármaco
- ✅ Interface móvel com bottom sheet e tab bar
- ✅ Suporte a gestos de toque (orbit, pinch-to-zoom via three.js)

---

## Notas de compatibilidade WebGL no Android

A app usa WebGL 2 via Three.js / react-three-fiber. A WebView do Android suporta WebGL 2
desde a API 24 (Android 7.0) com hardware acceleration activo, que é o padrão em todos
os dispositivos modernos.

Em dispositivos muito antigos ou com GPU sem suporte a WebGL 2, a cena 3D pode não
renderizar. O resto da interface (texto, painéis, quiz) continua funcional.
