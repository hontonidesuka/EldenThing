package game.action;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.GameMap;

import java.util.ArrayList;
import java.util.List;

/**
 * Class TradeAction that extends Action.
 * Stores the information of one single Item exchange offered by a TradingActor.
 * Created by:
 * @author Rebecca Lim
 */

public class TradeAction extends Action {
    private int giveQuantity;
    private Item giveItem;
    private int receiveQuantity;
    private Item receiveItem;

    /**
     * Public constructor for a TradeAction object.
     * @param giveQuantity, The amount of giveItem needed.
     * @param giveItem, The type of Item that the player will pay.
     * @param receiveQuantity, the amount of receiveItem received.
     * @param receiveItem, the type of Item that the player will receive.
     */

    public TradeAction(int giveQuantity, Item giveItem, int receiveQuantity, Item receiveItem) {
        this.giveQuantity = giveQuantity;
        this.giveItem = giveItem;
        this.receiveQuantity = receiveQuantity;
        this.receiveItem = receiveItem;
    }

    /**
     * Public method for executing the running action.
     * @param actor The actor performing the action.
     * @param map The map the actor is on.
     * @return A String status message describing the results of the execution
     */
    @Override
    public String execute(Actor actor, GameMap map) {
        String result = "";
        int itemCounter = 0;
        List<Item> removingItem = new ArrayList<>();
        for (Item i : actor.getItemInventory()) {
            if (i.toString().equals(giveItem.toString())) {
                removingItem.add(i);
                itemCounter++;
                if (itemCounter >= this.giveQuantity) {
                    break;
                }
            }
        }
        if (itemCounter < giveQuantity) {
            return String.format("Insufficient funds. You have %s %s, and %s %s costs %s %s.", itemCounter, this.giveItem, this.receiveQuantity, this.receiveItem, this.giveQuantity, this.giveItem);
        }

        for (Item i : removingItem) {
            actor.removeItemFromInventory(i);
        }
        for (int i = 0; i < receiveQuantity; i++) {
            actor.addItemToInventory(receiveItem);
        }
        result += "\n" + ((TradeEffect) giveItem).TradeEffect(actor);
        result += "\n" + String.format("Trade successful. You have traded away %s %s for %s %s.", this.giveQuantity, this.giveItem, this.receiveQuantity, this.receiveItem);
        return result;
    }

    /**
     * Public method for the menu description when prompted in console.
     * @param actor The actor performing the action.
     * @return A String in the form of "Player trades Item for Item."
     */
    @Override
    public String menuDescription(Actor actor) {
        return String.format("%s trades %s %s for %s %s.", actor, this.giveQuantity, this.giveItem, this.receiveQuantity, this.receiveItem);
    }
}
