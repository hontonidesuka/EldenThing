package game.divinethings;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.items.Item;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Ground;
import edu.monash.fit2099.engine.positions.Location;
import game.attributes.Status;
import game.attributes.Effect;


import java.util.ArrayList;
import java.util.List;

/**
 * @author vanshika
 * Class Frost power that handles fucntionality of frost power
 */

public class FrostPower implements DivinePower {
    @Override
    public String execute(Actor attacker, Actor target, GameMap map) {
        Location targetLocations = map.locationOf(target);
        Ground targetGround = targetLocations.getGround();

        if (targetGround.hasCapability(Effect.WATER)) {
            List<Item> inventoryItems = new ArrayList<>(target.getItemInventory());

            for (Item item : inventoryItems) {
                targetLocations.addItem(item);
                target.removeItemFromInventory(item);
            }

            return target + " slips on the frost and drops its entire inventory.";
        }
        return " Frost power * ";
    }


    @Override
    public String toString() {
        return "Frost ❄️";
    }
}




