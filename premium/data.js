export const parts=[
['Engine','4.5 L V8','Two banks of four cylinders sit just behind the seats. Air flows through the twin red intake plenums above the cylinders. Without turbochargers, this engine makes its peak power at 9,000 rpm.','Configuration|90° V8','Displacement|4,499 cc','Peak power|570 CV at 9,000 rpm','Peak torque|540 Nm at 6,000 rpm','Fuel system|Direct injection'],
['Transmission','Dual-clutch gearbox','One clutch carries the current gear while the other prepares the next. Pulling a paddle swaps their roles so the rear wheels keep receiving power through the shift.','Forward gears|7','Type|Dual clutch','Drive|Rear wheels','Shift control|Steering paddles'],
['Brakes','Carbon-ceramic brakes','The red caliper squeezes pads against both faces of the disc. Carbon ceramic helps the brakes stay consistent as their temperature rises during repeated stops.','Front discs|398 × 36 mm','Rear discs|360 × 32 mm','Front calipers|6 pistons','Rear calipers|4 pistons'],
['Wheels','20-inch alloys','The larger contact patch at the rear helps transfer power to the road. The open spokes reveal the brake discs and let hot air escape.','Rim diameter|20 inches','Front tyres|235/35 ZR20','Rear tyres|295/35 ZR20','Construction|Alloy'],
['Steering','Steering wheel','The driver can change the car’s responses using the Manettino selector without taking a hand off the wheel. Shift paddles sit behind the rim.','Drive modes|5','Shift control|Paddles','Starter|Wheel mounted','Selector|Manettino'],
['Headlights','Headlight assembly','A projector focuses the main beam. A separate strip of daytime running lights follows the curve of the front wing.','Main light|Bi-xenon','Running lights|LED','Location|Front wings','Assemblies|Left and right'],
['Exhaust','Triple exhaust','Exhaust gases from the two cylinder banks pass through a silencer and leave through three central outlets. Valves change the route through the system as engine load changes.','Outlets|3','Position|Rear centre','Engine banks|2','Flow control|Valved'],
['Suspension','Adaptive suspension','The coil spring supports the car while the damper controls how quickly the wheel settles after a bump. An electrical current changes the resistance of the fluid in the damper.','Front|Double wishbone','Rear|Multi-link','Damping|Magnetorheological','Assembly|Spring and damper'],
['Seats','Sport seats','Raised side bolsters support the torso and thighs through a corner. The low seat cushion places the driver close to the floor.','Layout|Two seats','Support|Side bolsters','Position|Ahead of engine','Trim shown|Black with red piping'],
['Doors','Door assembly','With no frame above the side glass, the window can seal against the retractable hardtop when the roof is closed. The mirror is attached near the leading edge.','Doors|2','Hinge|Front','Glass|Frameless','Mirror|Door mounted'],
['Cooling','Radiator and fan','Coolant carries heat from the engine to thin tubes in the radiator. Air moving over the fins absorbs that heat. The electric fan keeps air moving when the car is stationary.','System|Liquid cooled','Heat exchanger|Finned core','Airflow|Fan assisted','Location|Front'],
['Bonnet','Front luggage lid','The engine is behind the cabin, leaving the front compartment free for luggage. The low bonnet curves down between the raised front wings.','Opening|Front compartment','Engine location|Rear mid-mounted','Body structure|Aluminium','Body type|Spider']
]
export const icons={
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4M17 3v4M3 10h18M8 14h2M14 14h2M8 17h2',
menu:'M3 7h18M3 16h18',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',close:'M5 5l14 14M5 19 19 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',pin:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',off:'M3 3l18 18M6 6a9 9 0 0 0 12 12M10 3a9 9 0 0 1 11 11',orbit:'M8 6C-1 7-1 16 12 16s13-9 4-10M9 13l3 3-3 3M12 4v4',
0:'M7 4h8M11 4v3M2 10v6M2 13h3M5 9h3V7h8v3h2v6h-2v3H9l-4-4zM18 12h2l2-2v8l-2-2h-2',
1:'M6 5v14M12 5v14M18 5v7H6M4 4h4v2H4zM10 4h4v2h-4zM16 4h4v2h-4zM4 18h4v2H4zM10 18h4v2h-4z',
2:'M19 15A8 8 0 1 1 9 5M15 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2a10 10 0 0 1 10 10h-5a5 5 0 0 0-5-5z',
3:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M12 12V5M12 12l-7-2M12 12l7-2M12 12l-4 6M12 12l4 6',
4:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M3 10q9-3 18 0M2 12q9 0 9 10M22 12q-9 0-9 10',
5:'M11 6Q21 1 21 12t-10 6zM7 7 2 9M7 11l-5 2M7 15l-5 2',
6:'M4 14V8h6l4 3h7v6h-8l-4-3H4zM18 11v6M1 10h1M1 13h1',
7:'M12 2v4M7 6h10L7 9l10 2-10 3 10 2H7M12 16v6',
8:'M6 3h4v4H6zM6 8l2 9 10 1v3H6L3 9z',9:'M3 19V9l8-6h9v16zM3 10h17M15 14h2',10:'M2 5h20v14H2zM6 6v12M10 6v12M14 6v12M18 6v12',11:'M3 19l3-14h12l3 14zM9 8l-1 8M15 8l1 8'}
export const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'

