import { PhysicalItemPF2e } from "@7h3laughingman/pf2e-types";

export function overrideIsEquipped() {
    registerSettings();
    overrideBehavior();
}
function registerSettings() {
    game.settings.register("pf2e-drag-attach", "is-equipped", {
        name: "pf2e-drag-attach.settings.is-equipped.name",
        hint: "pf2e-drag-attach.settings.is-equipped.hint",
        type: new foundry.data.fields.StringField({
            initial: "default",
            choices: {
                default: "pf2e-drag-attach.settings.is-equipped.default",
                equipment: "pf2e-drag-attach.settings.is-equipped.equipment",
                any: "pf2e-drag-attach.settings.is-equipped.any",
            },
            required: true,
        }),
        config: true,
        scope: "world",
        requiresReload: true,
    });
}
function overrideBehavior() {
    const setting = game.settings.get("pf2e-drag-attach", "is-equipped");
    if (setting == "default") return;
    libWrapper?.register(
        "pf2e-drag-attach",
        "CONFIG.PF2E.Item.documentClasses.equipment.__proto__.prototype.isEquipped",
        function (this: PhysicalItemPF2e, wrapped: () => boolean) {
            return (
                ((setting === "any" ||
                    (setting === "equipment" && this.isOfType("equipment"))) &&
                    this.parentItem?.isEquipped) ||
                wrapped()
            );
        },
        "MIXED",
    );
}
