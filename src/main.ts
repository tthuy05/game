import { WebGLRenderer, Scene, PerspectiveCamera, Color } from 'three'
const renderer = new WebGLRenderer()
document.body.prepend(renderer.domElement)
const scene = new Scene()
scene.background = new Color(0x416e77)
renderer.setSize(innerWidth, innerHeight)
renderer.render(scene, new PerspectiveCamera())
