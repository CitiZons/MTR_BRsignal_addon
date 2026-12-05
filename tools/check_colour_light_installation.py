"""Regression contracts for explicitly selected legacy rod adapters."""
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
JAVA=ROOT/'src/main/java/org/mtrbr'
def run():
    renderer=(JAVA/'render/ColourLightSignalRenderer.java').read_text(encoding='utf-8')
    adapter=renderer.split('public static void legacyAttachment',1)[1]
    assert 'SignalRodMount.adapted(entity.getBlockState())' in adapter
    assert 'SignalConnections.connected' in adapter
    import json
    assets=ROOT/'src/main/resources/assets/mtr_brsignal_addon'
    for height in ['bottom','center','top']:
        body=json.loads((assets/f'models/block/colour_light/mount_speed_sign_{height}.json').read_text(encoding='utf8'))
        assert min(e['from'][2] for e in body['elements'])>=6
    assert 'List.of("signal_mast_auto","signal_mast"' in (JAVA/'ColourLightSignals.java').read_text(encoding='utf8')
    assert json.loads((assets/'lang/zh_cn.json').read_text(encoding='utf8'))['block.mtr_brsignal_addon.signal_mast_auto']=='信号杆(自动)'
    debug=(JAVA/'item/DebugToolItem.java').read_text(encoding='utf8')
    assert 'CycleArrowSignPacket(clickedPos)' in debug
    sign_renderer=(JAVA/'render/SpeedSignRenderer.java').read_text(encoding='utf8')
    assert 'ColourLightSignalRenderer.' not in sign_renderer
    assert 'SignalConnections' not in sign_renderer
    assert 'poleStart' in sign_renderer and 'poleHeight' in sign_renderer
    for base in ['signal_gantry_beam','signal_arm_left','signal_arm_right','signal_wall_bracket']:
        for direction in range(6):
            body=json.loads((assets/f'models/block/colour_light/{base}_connections_{1<<direction}.json').read_text(encoding='utf8'))
            lo=[min(e['from'][i] for e in body['elements']) for i in range(3)]
            hi=[max(e['to'][i] for e in body['elements']) for i in range(3)]
            axis=[1,1,2,2,0,0][direction]
            assert (hi[axis]==16 if direction%2 else lo[axis]==0),(base,direction)

    connections=(JAVA/'block/SignalConnections.java').read_text(encoding='utf8')
    assert 'side.getAxis().isVertical() || beam(own) || beam(neighbor)' in connections
    beam=json.loads((assets/'models/block/colour_light/signal_gantry_beam_connections_3.json').read_text(encoding='utf8'))
    for label,lo,hi in [('ordinary_lower_mast',[6,0,6],[10,6,10]),('ordinary_upper_mast',[6,10,6],[10,16,10])]:
        parts=[e for e in beam['elements'] if e['name']==label]
        assert parts and all(e['from'][0]>=lo[0] and e['to'][0]<=hi[0] and e['from'][2]>=lo[2] and e['to'][2]<=hi[2] for e in parts)
    assert not any('saddle' in e['name'] or 'suspension' in e['name'] for e in beam['elements'])
    for side in ['left','right']:
        joint=json.loads((assets/f'models/block/colour_light/mount_side_joint_{side}.json').read_text(encoding='utf8'))
        assert all(e['to'][0]<=6 if side=='left' else e['from'][0]>=10 for e in joint['elements'])
    head=json.loads((assets/'models/block/colour_light/colour_light_led_4.json').read_text(encoding='utf8'))
    assert not any(e['name']=='lower_mounting_tongue' for e in head['elements'])
    for e in head['elements']:
        if 'machined_rim' in e['name']:
            assert all(face['texture']=='#edge' for face in e['faces'].values())
    for element in head['elements']:
        if '_visor_' in element['name'] or '_hood_' in element['name']:
            assert all(face['texture']=='#visor' for face in element['faces'].values())
    post=json.loads((assets/'models/block/colour_light/mount_post.json').read_text(encoding='utf8'))
    bridges=[e for e in post['elements'] if e['name']=='front_head_bridge']
    assert bridges and min(e['from'][2] for e in bridges)==5.25
    assert all('north' not in e['faces'] for e in bridges)
    assert 'isFaceSturdy' in renderer.split('public static void rodEnds')[1]
    support_code=(JAVA/'block/SignalSupportBlock.java').read_text(encoding='utf8')
    assert '!level.getBlockState(pos.below()).isFaceSturdy' in support_code
    far=(JAVA/'render/SignalFarRenderer.java').read_text(encoding='utf8')
    assert 'getEffectiveRenderDistance()' in far and 'onRenderLevel' not in far
    for name in ['ColourLightSignalRenderer','SignalSupportRenderer','SpeedSignRenderer','PositionLightSignalRenderer','ColorLightIndicatorRenderer','LedIndicatorRenderer','RepeatingSignalRenderer']:
        assert 'getViewDistance() { return SignalFarRenderer.viewDistance(); }' in (JAVA/f'render/{name}.java').read_text(encoding='utf8')
    assert 'public int getRenderDistance2()' in (JAVA/'mixin/RenderSignalBaseMixin.java').read_text(encoding='utf8')
    assert 'SignalFarRenderer::onRenderLevel' not in (JAVA/'client/ClientHooks.java').read_text(encoding='utf8')
    assert 'lamp.size()*.5F/16' in renderer and 'glow?1F' not in renderer
    simple=json.loads((assets/'models/block/colour_light/colour_light_led_1.json').read_text(encoding='utf8'))
    assert max(e['to'][1] for e in simple['elements'])==11.5
    base=json.loads((assets/'models/block/colour_light/signal_gantry_beam.json').read_text(encoding='utf8'))
    assert not any(e['name']=='connection_sleeve' for e in base['elements'])
    for name in ['post','led_rod','display_rod','repeater_rod']:
        raised=json.loads((assets/f'models/block/colour_light/mount_{name}_bottom.json').read_text(encoding='utf8'))
        assert min(e['from'][1] for e in raised['elements'])==1
        assert not any('shoe' in e['name'] or 'foot' in e['name'] for e in raised['elements'])
    for name in ['left','right']:
        rib=json.loads((assets/f'models/block/colour_light/mount_{name}.json').read_text(encoding='utf8'))
        assert any(e['name']=='vertical_reinforcing_rib' for e in rib['elements'])
    assert not any('identification' in e['name'] for e in head['elements'])
    ordinary=json.loads((assets/'models/block/colour_light/signal_mast_auto_top.json').read_text(encoding='utf8'))
    for variant in ['post_top','post_bottom_top']:
        capped=json.loads((assets/f'models/block/colour_light/mount_{variant}.json').read_text(encoding='utf8'))
        a=[e for e in ordinary['elements'] if e['name']=='auto_cap']
        b=[e for e in capped['elements'] if e['name']=='auto_cap']
        assert a==b,(variant,'original automatic cap')
        assert not any(e['name']=='cap_crown' for e in capped['elements'])
    assert not any(e['name'] in ('back_bridge','cable_drop','cable_gland') for e in post['elements']+head['elements'])
    for side in ['left','right']:
        arm=json.loads((assets/f'models/block/colour_light/mount_{side}.json').read_text(encoding='utf8'))
        rib=[e for e in arm['elements'] if e['name']=='vertical_reinforcing_rib']
        assert rib
        assert max(e['to'][0] for e in rib)-min(e['from'][0] for e in rib)==3
        assert max(e['to'][2] for e in rib)-min(e['from'][2] for e in rib)==2.5
        assert any(e['name']=='arm_upper_flange' for e in arm['elements'])
        assert not any(e['name']=='mast_connection_plate' for e in arm['elements'])
        ends=[e for e in arm['elements'] if e['name']=='arm_end_connector']
        assert ends and all(e['to'][1]-e['from'][1]<=2 for e in ends)
    assert simple['elements']
    min_y=min(e['from'][1] for e in simple['elements']);max_y=max(e['to'][1] for e in simple['elements'])
    manifest=json.loads((assets/'models/colour_light_signals.json').read_text(encoding='utf8'))
    single=next(e for e in manifest['heads'] if e['id']=='colour_light_led_1')
    assert single['lamps'][0]['y']==(min_y+max_y)/2
    # Solid volume clearance, not merely individual model coordinate validation.
    def elements(name):
        return json.loads((assets/f'models/block/colour_light/mount_{name}.json').read_text(encoding='utf8'))['elements']
    def overlaps(a,b):
        return all(min(a['to'][i],b['to'][i])-max(a['from'][i],b['from'][i])>1e-7 for i in range(3))
    for family,original in [('led_rod','led_indicator'),('display_rod','indicator_1-2-3-4-5-6_null'),('repeater_rod','banner_repeating_signal')]:
        casing=json.loads((assets/f'models/block/{original}.json').read_text(encoding='utf8'))['elements']
        # Brackets touch rear surfaces; their solids must not enter the casing.
        for fixing in elements(family):
            for shell in casing:
                assert not overlaps(fixing,shell),(family,fixing['name'],shell.get('name'))
    # Quarter-turn conversion must invert the renderer's negative-Y rotation.
    support=(JAVA/'block/SignalSupportBlock.java').read_text(encoding='utf8')
    assert 'rotated.getCounterClockWise()' in support
    for name in ['wall','hanging']:
        assert min(e['from'][2] for e in elements(name))>=11.25,name
    for side in ['left','right']:
        assert min(e['from'][2] for e in elements('side_joint_'+side))>=6

    for name in ['SpeedSignBlock','ColorLightIndicatorBlock','LedIndicatorBlock','RepeatingSignalBlock','PositionLightSignalBlock']:
        body=(JAVA/'block'/(name+'.java')).read_text(encoding='utf-8')
        assert 'setValue(SignalRodMount.ADAPTED,false)' in body,name
        assert 'SignalRodMount.ADAPTED' in body.split('createBlockStateDefinition',1)[1].split('}',1)[0],name
    assert 'SignalSupportBlock.isMast(state)' not in (JAVA/'block/IndicatorMount.java').read_text(encoding='utf-8')
    for name in ['SignalDebugScreen','SpeedSignScreen','IndicatorInfoScreen']:
        assert (JAVA/'screen'/(name+'.java')).is_file()
    sign=(JAVA/'render/SpeedSignRenderer.java').read_text(encoding='utf-8')
    assert 'SignalRodMount.adapted(state)' in sign and ': texture("mtr_signal_pole")' in sign
    registry=(JAVA/'ColourLightSignals.java').read_text(encoding='utf-8')
    assert 'if(style.equals("led")) ITEMS.add(item)' in registry
    print('Installation contracts passed: original rods default, explicit selection, no adjacency replacement, single visible family')
if __name__=='__main__': run()
