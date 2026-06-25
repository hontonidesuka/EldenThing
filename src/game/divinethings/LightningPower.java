package game.divinethings;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Ground;
import edu.monash.fit2099.engine.positions.Location;
import game.actor.DancingLion;
import game.attributes.Effect;

/**
 * Lighting Power class is used to contain and maintain all the functionality of the the lighting power class
 * @author vanshika
 */

public class LightningPower implements DivinePower {

    private int damage;

    public LightningPower() {
        this.damage = 50;
    }

    @Override
    public String execute(Actor attacker, Actor target, GameMap map) {
        Display display = new Display();
        for (Exit exit : map.locationOf(attacker).getExits()) {
            Location destination = exit.getDestination();

            if (destination.containsAnActor()) {
                Ground ground = destination.getGround();

                if (ground.hasCapability(Effect.WATER)) {
                    destination.getActor().hurt(this.damage * 2);
                } else {
                    destination.getActor().hurt(this.damage);
                }
            }

        }

        return "Lightning ⚡ strikes";

    }

    @Override
    public String toString() {
        return "Lightning ⚡";
    }
}
