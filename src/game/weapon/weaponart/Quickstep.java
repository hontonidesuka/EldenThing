package game.weapon.weaponart;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;

import java.util.ArrayList;
import java.util.Random;

/**
 * @author: Vanshika Gupta
 * Quickstep weapons interface allows actor attack and randomly move through an exit at the same time.
 */

public class Quickstep implements WeaponArt {

    Display display = new Display();
    private final Random random =new Random();

    /**
     * represents what happens when Quickstep is applied
     * @param attacker actor using the weaponArt
     * @param target actor being inflicted with the weapon art
     * @param map current map
     */
    @Override
    public void perform(Actor attacker, Actor target, GameMap map) {
        ArrayList<Action> actions = new ArrayList<>();

        for (Exit exit : map.locationOf(attacker).getExits()) {
            Location destination = exit.getDestination();
            if (destination.canActorEnter(attacker)) {
                actions.add(exit.getDestination().getMoveAction(attacker, "around", exit.getHotKey()));
            }
        }

        actions.get(random.nextInt(actions.size()));

        display.println("Quick Step used");

    }
}







