import {
    ActorPF2e,
    ActorSheetPF2e,
    PhysicalItemPF2e,
} from "@7h3laughingman/pf2e-types";

const subitemTemplate = (
    item: PhysicalItemPF2e,
    actor: ActorPF2e,
    sheet: ActorSheetPF2e<ActorPF2e>,
) =>
    foundry.applications.handlebars.renderTemplate(
        "systems/pf2e/templates/actors/partials/item-line.hbs",
        {
            item,
            isSubitem: true,
            actor,
            user: game.user,
            owner: actor.isOwner,
            editable: sheet.isEditable,
        },
    );

export function showNestedItems() {
    async function nestItems(
        li: HTMLUListElement,
        actor: ActorPF2e,
        sheet: ActorSheetPF2e<ActorPF2e>,
    ) {
        const dataset = (li as HTMLUListElement).dataset;
        const uuid = dataset.uuid!;
        const item = foundry.utils.fromUuidSync(
            uuid,
        ) as PhysicalItemPF2e | null;
        if (!item) return;
        const subitems = item.subitems.contents;
        if (subitems.length == 0) return;
        const list = document.createElement("ul");
        list.classList.add("items", "subitems");
        const listContents = (
            await Promise.all(
                subitems.map((i) => subitemTemplate(i, actor, sheet)),
            )
        ).join("");
        list.innerHTML = listContents;
        await list.querySelectorAll("li[data-uuid]").forEach((e) => {
            e.classList.add("subsubitem");
            nestItems(e as HTMLUListElement, actor, sheet);
        });

        li.appendChild(list);
    }

    Hooks.on("renderActorSheetPF2e", (sheet) => {
        const { actor, form } = sheet as ActorSheetPF2e<ActorPF2e>;
        if (!actor.isOfType("npc", "character", "party")) return;
        form.querySelectorAll(
            ".inventory ul.items > li[data-item-id] ul.items.subitems li[data-uuid]",
        ).forEach(async (li) => {
            nestItems(
                li as HTMLUListElement,
                actor,
                sheet as ActorSheetPF2e<ActorPF2e>,
            );
        });
    });
}
