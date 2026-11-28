#define HIGHP

uniform sampler2D u_texture;
uniform float u_strength;

varying vec2 v_texCoords;




void main(){
    float mask = texture2D(u_texture, v_texCoords).a * clamp(u_strength, 0.0, 1.0);
    gl_FragColor = vec4(mask, mask, mask, mask);
}
