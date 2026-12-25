import bpy,math
from mathutils import Vector as V, Matrix as M
def upd(): bpy.context.view_layer.update()
def wmove(r,n,to):
    upd();p=r.pose.bones[n];m=p.matrix.copy();m.translation=V(to);p.matrix=m;upd()
def wrot(r,n,axis,deg):
    upd();p=r.pose.bones[n];m=p.matrix.copy();t=m.translation.copy();p.matrix=M.Translation(t)@M.Rotation(math.radians(deg),4,axis)@M.Translation(-t)@m;upd()
def act(r,name,t=0):
    a=bpy.data.actions.get(name)
    if a: r.pose.apply_pose_from_action(a,evaluation_time=t);upd()
    else: print('NOACT',name)
def sit(r):
    act(r,'Hand Relaxed')
    wmove(r,'TORSO-Spine',(0,.04,.64)); wrot(r,'TORSO-Spine','X',6)
    for s,k in(('L',1),('R',-1)):
        wmove(r,f'IK-Foot.{s}',(k*.16,-.37-(.05 if s=='L' else -.07),.08)); wrot(r,f'IK-Foot.{s}','Z',k*10)
        wmove(r,f'POLE-Leg.{s}',(k*.30,-1.2,.8))
    wmove(r,'IK-Wrist.L',(.33,-.27,.797)); wrot(r,'IK-Wrist.L','Z',-115); wrot(r,'IK-Wrist.L','Y',8); wrot(r,'IK-Wrist.L','X',float(__import__('os').environ.get('LX','14')))
    wmove(r,'IK-Wrist.R',(-.15,-.21,.615)); wrot(r,'IK-Wrist.R','Z',118); wrot(r,'IK-Wrist.R','X',12)
    wmove(r,'POLE-Arm.L',(.75,.6,.8)); wmove(r,'POLE-Arm.R',(-.75,.55,.7))
    wrot(r,'FK-Head','X',-3)
