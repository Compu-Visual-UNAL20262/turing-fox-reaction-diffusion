// Explicit Phong fragment shader (view space). Owner: Nicolas.
//   I = ka*Ia + kd*Il*max(dot(N,L), 0) + ks*Il*pow(max(dot(R,V), 0), shininess)
// Note: uPhongAmbientColor and uPhongShininess use a custom prefix so p5.js
// does not overwrite them with its internal fillShader lighting uniforms.

precision highp float;

varying vec2 vTexCoord;
varying vec3 vNormal;
varying vec3 vViewPosition;

uniform sampler2D uTexture;
uniform vec3 uLightDirection;
uniform vec3 uPhongAmbientColor;
uniform vec3 uLightColor;
uniform vec3 uSpecularColor;
uniform float uPhongShininess;
uniform float uSpecularStrength;

void main() {
  vec3 rawColor = texture2D(uTexture, vTexCoord).rgb;
  // Convert sRGB texture into linear space so lighting preserves hue & midtones.
  vec3 baseColor = pow(max(rawColor, vec3(0.0)), vec3(2.2));

  vec3 N = normalize(vNormal);
  vec3 L = normalize(-uLightDirection);
  vec3 V = normalize(-vViewPosition);
  vec3 R = reflect(-L, N);

  // Hemispherical ambient fill: in p5 view space, -Y points upward (sky).
  float skyFactor = clamp(0.5 - 0.5 * N.y, 0.0, 1.0);
  vec3 hemiFill = mix(vec3(0.68, 0.64, 0.62), vec3(1.12, 1.16, 1.24), skyFactor);
  vec3 ambient = uPhongAmbientColor * hemiFill * baseColor;

  float diff = max(dot(N, L), 0.0);
  vec3 diffuse = uLightColor * baseColor * diff;
  // Restrict specular highlights to surfaces facing the light source.
  float spec = diff > 0.0 ? pow(max(dot(R, V), 0.0), uPhongShininess) : 0.0;
  vec3 specular = uSpecularColor * spec * uSpecularStrength;

  vec3 color = ambient + diffuse + specular;

  // Fresnel rim light separates shadowed edges from the dark studio backdrop.
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  vec3 rim = mix(baseColor, vec3(0.84, 0.90, 1.0), 0.40) * fresnel * 0.36;
  color += rim;

  // Soft highlight compression and linear -> sRGB gamma encoding.
  color = color / (1.0 + 0.15 * color) * 1.15;
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(color, 1.0);
}
