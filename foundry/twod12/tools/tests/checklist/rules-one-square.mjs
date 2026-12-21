// foundry/to-test.md, rules-one-square (v0.0.880, Rev 1): "A whole Advance always moves 1 square". (Do / Expect: see foundry/to-test.md.)
import { mv, check, needsEyes, done } from "./_mv.mjs";
const { MP } = await mv();
const one = MP.payMove({ need: 2, walk: 1, oneSquare: true });
check("Speed 1, climbing 1 square (2): it costs 1 AP, one whole Advance (movepay.mjs payMove's floor)", one.spent === 1 && one.floor, one);
const two = MP.payMove({ need: 4, walk: 1 });
check("2 squares away while climbing: 2 AP per climbed square (4)", two.spent === 4 && !two.floor, two);
needsEyes("The movement area showing the 8 squares around her and the Effect's Speed −7 stepper reaching −20.");
done();
