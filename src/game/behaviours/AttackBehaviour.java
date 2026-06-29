/**
 * A class that implements attack behavior towards two characters. If a character
 * is hostile to the other, it will initiate an attack
 * @author Jasmine Subroto
 */
package game.behaviours;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.Behaviour;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import game.action.AttackAction;
import game.attributes.Status;

public class AttackBehaviour implements Behaviour {


    /**
     * Constructor.
     */
    public AttackBehaviour() {

    }


    /**
     * Gets all executable actions (this being AttackAction)
     * @param actor the Actor acting
     * @param map the GameMap containing the Actor
     * @return a new attack action if characters are hostile)
     */
    @Override
    public Action getAction(Actor actor, GameMap map) {

        for (Exit exit : map.locationOf(actor).getExits()) {
            Location destination = exit.getDestination();
            if (destination.containsAnActor()) {
                Actor target = destination.getActor();
                if(target.hasCapability(Status.HOSTILE_TO_ENEMY)) {
                    return new AttackAction(target, exit.getName(), actor.getIntrinsicWeapon());
                }
            }
        }

        return null;
    }

}
