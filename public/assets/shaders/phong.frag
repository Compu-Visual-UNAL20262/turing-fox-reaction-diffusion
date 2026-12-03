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
  vec3 baseColor = texture2D(uTexture, vTexCoord).rgb;

  vec3 N = normalize(vNormal);
  vec3 L = normalize(-uLightDirection);
  vec3 V = normalize(-vViewPosition);
  vec3 R = reflect(-L, N);

  vec3 ambient = uPhongAmbientColor * baseColor;
  float diff = max(dot(N, L), 0.0);
  vec3 diffuse = uLightColor * baseColor * diff;
  float spec = pow(max(dot(R, V), 0.0), uPhongShininess);
  vec3 specular = uSpecularColor * spec * uSpecularStrength;

  vec3 color = ambient + diffuse + specular;
  gl_FragColor = vec4(color, 1.0);
}
