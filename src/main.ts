import "./style.css";
import Phaser from "phaser";
import { WorldScene } from "./world";
new Phaser.Game({type:Phaser.AUTO,parent:"game",width:768,height:512,backgroundColor:"#6aaf70",pixelArt:true,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[WorldScene]});