package game.action;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import game.actor.Scarab;

import java.util.Random;

/**
 * Class representing an action to drink water.
 * Otherwise, the execute method will throw an error.
 * Created by:
 * @contributor Rebecca Lim 33458464
 */
public class DrinkAction extends Action {

    private int healAmount;
    private Actor target;
    private Location location;

    /**
     * Constructor.
     *
     * @param target the Actor to heal
     * @param healAmount the amount of health to heal
     * @param location the location of the water
     */
    public DrinkAction(Actor target, int healAmount, Location location) {
        this.target = target;
        this.healAmount = healAmount;
        this.location = location;
    }


    /**
     * Executes the drink action, healing the actor and potentially spawning a Scarab.
     *
     * @param actor The actor performing the action.
     * @param map The map the actor is on.
     * @return a string describing the result of the action
     */
    @Override
    public String execute(Actor actor, GameMap map) {
        actor.heal(healAmount);
        Random rand = new Random();
        if (rand.nextInt(100) < 10) {
            // 10% chance to spawn a Scarab
            for (int i = 0; i < 9; i++) { // Try up to 9 times to find a valid location
                int dx = rand.nextInt(3) - 1; // Random value between -1 and 1
                int dy = rand.nextInt(3) - 1; // Random value between -1 and 1
                Location spawnLocation = map.at(location.x() + dx, location.y() + dy);
                if (!map.isAnActorAt(spawnLocation) && spawnLocation.canActorEnter(new Scarab())) {
                    map.addActor(new Scarab(), spawnLocation);
                    return actor + " drank water and a Scarab spawned!";
                }
            }
        }
        return actor + " drank water and healed " + healAmount + " health";
    }

    /**
     * Returns a description of the drink action for the menu.
     *
     * @param actor The actor performing the action.
     * @return a string representation of the action for the menu
     */
    @Override
    public String menuDescription(Actor actor) {
        return actor + " drinks water";
    }
}