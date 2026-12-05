"""Derived shunt bodies: preserve housing and retexture only native rod hardware for manual adaptation."""
import copy,json
from generate_colour_light_signals import ASSETS,write_json

def run():
    for file in [ASSETS/'blockstates/position_light_signal.json',ASSETS/'blockstates/yellow_position_light_signal.json']:
        data=json.loads(file.read_text(encoding='utf8')); variants={}
        for key,value in data['variants'].items():
            if 'adapted_rod=' in key:
                if 'adapted_rod=true' in key: continue
                key=key.replace(',adapted_rod=false','')
            variants[key+',adapted_rod=false']=value
            variant=copy.deepcopy(value);name=value['model'].split(':')[1]
            source=json.loads((ASSETS/'models'/(name+'.json')).read_text(encoding='utf8'))
            source['textures']['adapted_steel']='mtr_brsignal_addon:block/colour_light/steel'
            for element in source['elements']:
                if element.get('name') in ('mtr_pole','ground_post','ground_foot','pole_clamp'):
                    for face in element['faces'].values(): face['texture']='#adapted_steel'
            target='block/colour_light/adapted_'+name.split('/')[-1]
            write_json(ASSETS/'models'/(target+'.json'),source)
            variant['model']='mtr_brsignal_addon:'+target
            variants[key+',adapted_rod=true']=variant
        write_json(file,{'variants':variants})
if __name__=='__main__':run()
