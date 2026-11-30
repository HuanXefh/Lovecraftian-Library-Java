#define HIGHP

uniform sampler2D u_texture;
uniform sampler2D u_screen;
uniform vec2 u_screenSize;
uniform float u_strength;

varying vec2 v_texCoords;




void main(){
    float coverage = texture2D(u_texture, v_texCoords).a;
    float t = coverage * clamp(u_strength, 0.0, 1.0);
    vec2 uv = gl_FragCoord.xy / u_screenSize;
    vec3 bg = texture2D(u_screen, uv).rgb;
    float gray = dot(bg, vec3(0.299, 0.587, 0.114));

    gl_FragColor = vec4(vec3(gray), t);
}
