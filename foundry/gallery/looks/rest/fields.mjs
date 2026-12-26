// Foundry's data fields, enough of them for data.mjs's schemas and itemcode.mjs (a field's keys, element, choices, default). Import it before data.mjs.
class Field { constructor(o = {}) { this.o = o ?? {}; this.choices = this.o.choices; this.integer = this.o.integer; this.min = this.o.min; } getInitialValue() { const i = this.o.initial; return typeof i === "function" ? i() : i; } }
const kind = d => class extends Field { getInitialValue() { return super.getInitialValue() ?? d; } };
class ArrayField extends Field { constructor(el, o) { super(o); this.element = el; } }
class SchemaField extends Field { constructor(fields, o) { super(o); this.fields = fields; } }
const StringField = kind(""), F = globalThis.foundry;
F.data ??= {};
F.data.fields = { SchemaField, ArrayField, SetField: class extends ArrayField {}, NumberField: kind(0), BooleanField: kind(false), StringField, HTMLField: class extends StringField {}, ColorField: class extends StringField {}, ObjectField: kind({}), AnyField: Field };
F.abstract ??= {}; F.abstract.TypeDataModel ??= class {};
const D = await import("../../../twod12/module/data.mjs");
export const schemaOf = type => new SchemaField(D[{ action: "ActionData", feature: "FeatureData", talent: "TalentData", weapon: "WeaponData", armor: "ArmorData", gear: "GearData", effect: "EffectData", folk: "FolkData", class: "ClassData" }[type]].defineSchema());
